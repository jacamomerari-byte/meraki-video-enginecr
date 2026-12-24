#!/usr/bin/env python3
"""Transcribe audio o video local a captions.json (formato Caption de @remotion/captions).

Uso: python scripts/transcribe.py entrada.mp4 salida.json --model DIR
DIR: Parakeet TDT 0.6b v3 int8 para sherpa-onnx (ver docs/TECHNICAL_TESTS.md).
Se eligió sobre Whisper base porque sí entrega tiempos por palabra. Detecta el idioma solo.
Nada sale de la máquina. Los audios de más de 14 s se dividen en la pausa más silenciosa.
"""
import argparse
import json
import os
import subprocess
import sys

import numpy as np
import sherpa_onnx

RATE = 16000
CHUNK_SECONDS = 14  # con bloques largos el modelo llegó a confundir español con inglés


ENGLISH = {"the", "of", "and", "is", "that", "you", "your", "to", "if", "what", "with", "this", "or"}
SPANISH = {"el", "la", "los", "las", "de", "y", "es", "que", "su", "si", "con", "en", "o", "un", "una", "para", "por"}


def looks_english(text):
    words = text.lower().split()
    english = sum(w in ENGLISH for w in words)
    return english >= 2 and english * 2 > sum(w in SPANISH for w in words)


def quietest(samples, low, high):
    window = int(0.3 * RATE)
    return low + int(np.convolve(samples[low:high] ** 2, np.ones(window), "valid").argmin()) + window // 2


def split(samples):
    """Corta en la pausa más silenciosa del último tercio de cada bloque."""
    start, parts = 0, []
    while len(samples) - start > CHUNK_SECONDS * RATE:
        cut = quietest(samples, start + int(CHUNK_SECONDS * RATE * 0.65), start + CHUNK_SECONDS * RATE)
        parts.append((start, cut))
        start = cut
    return [*parts, (start, len(samples))]


def words_from_tokens(tokens, starts, end_seconds):
    """Une subpalabras. Un token que abre con espacio inicia palabra."""
    words = []
    for token, start in zip(tokens, starts):
        if words and not token.startswith(" "):
            words[-1]["text"] += token
        else:
            words.append({"text": token, "start": start})
    captions = []
    for i, w in enumerate(words):
        end = words[i + 1]["start"] if i + 1 < len(words) else end_seconds
        captions.append({
            "text": w["text"],
            "startMs": round(w["start"] * 1000),
            "endMs": round(max(end, w["start"]) * 1000),
            "timestampMs": None,
            "confidence": None,
        })
    return captions


def main():
    p = argparse.ArgumentParser()
    p.add_argument("input")
    p.add_argument("output")
    p.add_argument("--model", required=True)
    a = p.parse_args()

    pcm = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", a.input, "-vn", "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"],
        check=True, stdout=subprocess.PIPE).stdout
    samples = np.frombuffer(pcm, dtype=np.float32)
    seconds = len(samples) / RATE
    if not len(samples):
        sys.exit("El archivo no tiene audio.")

    def model(name):
        path = os.path.join(a.model, name)
        if not os.path.isfile(path):
            sys.exit(f"Falta {name} en {a.model}")
        return path

    rec = sherpa_onnx.OfflineRecognizer.from_transducer(
        encoder=model("encoder.int8.onnx"), decoder=model("decoder.int8.onnx"),
        joiner=model("joiner.int8.onnx"), tokens=model("tokens.txt"),
        model_type="nemo_transducer", num_threads=4)
    def decode(start, end):
        """Texto y palabras de un bloque. Si parece inglés, lo divide y repite: el modelo se confunde a veces."""
        stream = rec.create_stream()
        stream.accept_waveform(RATE, samples[start:end])
        rec.decode_stream(stream)
        result = stream.result
        if result.tokens and not result.timestamps:
            sys.exit("El modelo no devolvió marcas de tiempo por token; no se escribe captions.json.")
        if looks_english(result.text) and end - start > 4 * RATE:
            cut = quietest(samples, start + (end - start) // 3, end - (end - start) // 3)
            return decode(start, cut) + decode(cut, end)
        offset = round(start / RATE * 1000)
        return [{**c, "startMs": c["startMs"] + offset, "endMs": c["endMs"] + offset}
                for c in words_from_tokens(result.tokens, result.timestamps, (end - start) / RATE)]

    captions = [c for start, end in split(samples) for c in decode(start, end)]
    text = "".join(c["text"] for c in captions).strip()
    if looks_english(text):
        print("AVISO: el resultado parece inglés; revisar el texto.")
    print(f"Audio {seconds:.2f}s · texto: {text}")
    with open(a.output, "w", encoding="utf-8") as f:
        json.dump(captions, f, ensure_ascii=False, indent=2)
    print(f"{len(captions)} palabras -> {a.output}")


if __name__ == "__main__":
    main()
