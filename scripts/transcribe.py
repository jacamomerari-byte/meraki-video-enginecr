#!/usr/bin/env python3
"""Transcribe audio o video local a captions.json (formato Caption de @remotion/captions).

Uso: python scripts/transcribe.py entrada.mp4 salida.json --model DIR
DIR: Parakeet TDT 0.6b v3 int8 para sherpa-onnx (ver docs/TECHNICAL_TESTS.md).
Se eligió sobre Whisper base porque sí entrega tiempos por palabra. Detecta el idioma solo.
Nada sale de la máquina. Límite actual: 60 s por archivo; no probado con más.
"""
import argparse
import json
import os
import subprocess
import sys

import numpy as np
import sherpa_onnx

RATE = 16000
MAX_SECONDS = 60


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
    if not 0 < seconds <= MAX_SECONDS:
        sys.exit(f"Duración {seconds:.1f}s fuera de rango (máximo {MAX_SECONDS}s). Divide el audio primero.")

    def model(name):
        path = os.path.join(a.model, name)
        if not os.path.isfile(path):
            sys.exit(f"Falta {name} en {a.model}")
        return path

    rec = sherpa_onnx.OfflineRecognizer.from_transducer(
        encoder=model("encoder.int8.onnx"), decoder=model("decoder.int8.onnx"),
        joiner=model("joiner.int8.onnx"), tokens=model("tokens.txt"),
        model_type="nemo_transducer", num_threads=4)
    stream = rec.create_stream()
    stream.accept_waveform(RATE, samples)
    rec.decode_stream(stream)
    result = stream.result
    print(f"Audio {seconds:.2f}s · texto: {result.text.strip()}")
    if not result.timestamps:
        sys.exit("El modelo no devolvió marcas de tiempo por token; no se escribe captions.json.")
    captions = words_from_tokens(result.tokens, result.timestamps, seconds)
    with open(a.output, "w", encoding="utf-8") as f:
        json.dump(captions, f, ensure_ascii=False, indent=2)
    print(f"{len(captions)} palabras -> {a.output}")


if __name__ == "__main__":
    main()
