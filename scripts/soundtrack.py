#!/usr/bin/env python3
"""Compone música original y efectos sincronizados con una edición.
Uso: python3 scripts/soundtrack.py edit.json carpeta_salida  ->  music.wav y sfx.wav
Requiere numpy, fluidsynth y fluid-soundfont-gm (apt, licencia MIT).
edit.json aporta:
  score: [{start, end, bars, mood: groove|stroll|still|end}]   secciones; cada una empieza en un corte
  sfx:   [{name, at, gain?, end?}]                      segundos del video final; gain en dB
  transpose: semitonos para distinguir la música de cada pieza
"""
import json
import struct
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

SR = 48000
SOUNDFONT = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
rng = np.random.default_rng(2027)

# Acordes sin fundamental para el piano eléctrico; el contrabajo la aporta. Tono: fa mayor.
CHORDS = {
    "F": (29, [57, 60, 64, 67]), "Em": (28, [55, 59, 62, 66]), "Dm": (26, [53, 57, 60, 64]),
    "C": (24, [52, 55, 59, 62]), "Bb": (34, [53, 57, 60, 62]), "Am": (33, [55, 60, 62, 64]),
    "Gm": (31, [53, 58, 60, 62]), "Cs": (24, [53, 58, 62, 64]),
}
GROOVE = ["F", "Dm", "Bb", "Cs", "Am", "Dm", "Gm", "Cs"]
STROLL = ["Am", "Dm", "Gm", "Cs", "F", "Bb", "Gm", "Cs"]
STILL = ["Dm", "Bb", "Gm", "Cs"]
RHODES, BASS, PIANO, STRINGS, DRUMS = 0, 1, 2, 3, 9


def compose(score, shift=0):
    notes = []  # (inicio, duración, canal, nota, intensidad)

    def play(at, length, ch, key, vel):
        key += 0 if ch == DRUMS else shift
        at += rng.normal(0, 0.006)
        notes.append((max(at, 0), length, ch, key, int(np.clip(vel + rng.normal(0, 4), 1, 127))))

    for part in score:
        bars, bar = part["bars"], (part["end"] - part["start"]) / part["bars"]
        beat = bar / 4
        swing = beat * 0.62
        loop = {"groove": GROOVE, "stroll": STROLL, "still": STILL, "end": ["F"]}[part["mood"]]
        for i in range(bars):
            t = part["start"] + i * bar
            root, voicing = CHORDS[loop[i % len(loop)]]
            following = CHORDS[loop[(i + 1) % len(loop)]][0]
            if part["mood"] in ("groove", "stroll"):
                hits = [(0, 1.4, 62), (beat + swing, 1.6, 54)] if i % 2 == 0 else [(swing, 1.2, 56), (2 * beat + swing, 1.2, 52)]
                for at, length, vel in hits:
                    for key in voicing:
                        play(t + at, length * beat, RHODES, key, vel)
                approach = following + (1 if following < root else -1)
                for at, key, vel in [(0, root, 88), (beat * 1 + swing, root + 7, 66), (beat * 2, root + 12, 74), (beat * 3, root + 7, 70), (beat * 3 + swing, approach, 60)]:
                    play(t + at, beat * 0.85, BASS, key + 12, vel)
                for b in range(4):
                    play(t + b * beat, 0.2, DRUMS, 51, 44 if b % 2 else 36)  # platillo
                    if b % 2:
                        play(t + b * beat + swing, 0.2, DRUMS, 51, 28)
                        play(t + b * beat, 0.2, DRUMS, 44, 48)  # charles con el pie
                        play(t + b * beat, 0.2, DRUMS, 38, 34)  # escobilla
                if i % 4 == 3:  # respuesta breve del piano al final de la frase
                    for k, key in enumerate([72, 74, 77]):
                        play(t + 2 * beat + k * beat / 2, beat, PIANO, key, 46)
            elif part["mood"] == "still":
                for key in voicing:
                    play(t, bar, STRINGS, key, 66)
                play(t, bar, PIANO, root + 12, 74)
                for k, key in enumerate([voicing[0], voicing[2], voicing[3], voicing[1] + 12]):
                    play(t + k * beat, beat * 1.8, PIANO, key + 12, 72 - 3 * k)
            else:
                for k, key in enumerate([root + 12, *voicing, 72, 76, 79]):
                    play(t + k * 0.045, bar, PIANO, key, 60)
                for key in voicing:
                    play(t, bar, RHODES, key, 54)
                play(t, bar, BASS, root + 12, 84)
    return notes


def midi(notes):
    def varlen(n):
        out = [n & 127]
        while n := n >> 7:
            out.insert(0, (n & 127) | 128)
        return bytes(out)

    events = [(0, 0, bytes([0xC0 | ch, program])) for ch, program in [(RHODES, 4), (BASS, 32), (PIANO, 0), (STRINGS, 48), (DRUMS, 40)]]
    events += [(0, 1, bytes([0xB0 | ch, 7, volume])) for ch, volume in [(RHODES, 122), (BASS, 74), (PIANO, 116), (STRINGS, 100), (DRUMS, 96)]]
    for at, length, ch, key, vel in notes:
        events += [(round(at * 1000), 3, bytes([0x90 | ch, key, vel])), (round((at + length) * 1000), 2, bytes([0x80 | ch, key, 0]))]
    track, last = b"\x00\xff\x51\x03\x0f\x42\x40", 0  # 1000 pulsos por segundo
    for at, _, data in sorted(events):
        track += varlen(at - last) + data
        last = at
    track += b"\x00\xff\x2f\x00"
    return b"MThd" + struct.pack(">IHHH", 6, 0, 1, 1000) + b"MTrk" + struct.pack(">I", len(track)) + track


def noise(seconds, low, high):
    """Ruido limitado en banda. low y high pueden variar en el tiempo (pares inicio-fin)."""
    n = int(seconds * SR)
    spec = np.fft.rfft(rng.normal(size=n))
    f = np.fft.rfftfreq(n, 1 / SR)
    x = np.fft.irfft(spec / (1 + (low / np.maximum(f, 1)) ** 4) / (1 + (f / high) ** 4), n)
    return x / np.abs(x).max()


def clock(seconds):
    return np.arange(int(seconds * SR)) / SR


def bell(freq, seconds, partials=((1, 1), (2.76, 0.35), (5.4, 0.12))):
    t = clock(seconds)
    return sum(a * np.sin(2 * np.pi * freq * k * t) * np.exp(-t * (4 + 3 * k)) for k, a in partials) * np.minimum(t / 0.004, 1)


def sweep(_):  # hoja que pasa: cambio de pantalla
    t = clock(0.42)
    p = t / 0.42
    return (noise(0.42, 300, 1400) * (1 - p) + noise(0.42, 900, 4500) * p) * np.sin(np.pi * p ** 0.7) ** 2


def thud(_):  # apoyo grave y corto para un acercamiento
    t = clock(0.45)
    low = np.sin(2 * np.pi * (62 * t + 1.6 * (1 - np.exp(-t * 30)))) * np.exp(-t * 11)
    # El altavoz del teléfono no reproduce el grave: el golpe en medios lo hace audible ahí.
    knock = np.sin(2 * np.pi * 420 * t) * np.exp(-t * 30) + 0.5 * noise(0.45, 350, 1800) * np.exp(-t * 26)
    return (low + 0.7 * knock) * np.minimum(t / 0.004, 1)


def match(cue):  # raspado, encendido y llama hasta el final de la escena
    total = cue.get("end", cue["at"] + 2) - cue["at"]
    t = clock(total)
    out = np.zeros(len(t))
    scrape = noise(0.24, 2200, 9000) * np.linspace(0.3, 0.8, int(0.24 * SR))
    scrape *= 0.6 + 0.4 * np.abs(noise(0.24, 20, 90))
    out[: len(scrape)] += scrape
    lit = 0.24
    flare = noise(total, 250, 3800) * np.where(t > lit, np.exp(-(t - lit) * 5), 0) * np.clip((t - lit) / 0.03, 0, 1)
    flame = noise(total, 90, 700) * np.clip((t - lit) / 0.3, 0, 1) * 0.22
    out += flare + flame
    for at in rng.uniform(lit + 0.4, total - 0.1, 7):  # chasquidos
        click = noise(0.012, 1500, 7000) * np.exp(-clock(0.012) * 350) * rng.uniform(0.15, 0.35)
        i = int(at * SR)
        out[i : i + len(click)] += click
    return out * np.clip((total - t) / 0.12, 0, 1)


def shop(_):  # campanilla de puerta
    out = np.zeros(int(1.3 * SR))
    for at, freq, gain in [(0, 1396.9, 1), (0.11, 1760, 0.8), (0.27, 1396.9, 0.35)]:
        b = bell(freq, 1) * gain
        i = int(at * SR)
        out[i : i + len(b)] += b
    return out


def message(_):  # dos burbujas: quinta ascendente, en el tono de la música
    out = np.zeros(int(0.9 * SR))
    for at, freq in [(0, 698.5), (0.4, 1046.5)]:
        b = bell(freq, 0.45, ((1, 1), (2, 0.18)))
        i = int(at * SR)
        out[i : i + len(b)] += b * np.exp(-clock(0.45) * 6)
    return out


def lock(_):  # dos piezas que encajan
    t = clock(0.3)
    return np.sin(2 * np.pi * 180 * t) * np.exp(-t * 28) + 0.6 * np.sin(2 * np.pi * 740 * t) * np.exp(-t * 40) + 0.6 * noise(0.3, 900, 3500) * np.exp(-t * 130)


def coin(_):  # moneda: cifras
    out = np.zeros(int(0.8 * SR))
    for at, freq, gain in [(0, 1975.5, 0.6), (0.07, 2637, 1)]:
        b = bell(freq, 0.7, ((1, 1), (1.51, 0.4), (2.7, 0.2))) * gain
        i = int(at * SR)
        out[i : i + len(b)] += b
    return out


def tick(_):  # toque seco: elementos de una lista
    t = clock(0.09)
    return (np.sin(2 * np.pi * 1150 * t) + 0.4 * noise(0.09, 1500, 5000)) * np.exp(-t * 70) * np.minimum(t / 0.001, 1)


def plate(_):  # loza sobre la mesa
    return bell(1240, 0.5, ((1, 1), (2.32, 0.6), (4.1, 0.3))) * np.exp(-clock(0.5) * 9)


SFX = {"coin": coin, "tick": tick, "plate": plate, "sweep": sweep, "thud": thud, "match": match, "shop": shop, "message": message, "lock": lock}


def save(path, stereo):
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(stereo, -1, 1) * 32767).astype("<i2").tobytes())


def main():
    edit, out = json.loads(Path(sys.argv[1]).read_text()), Path(sys.argv[2])
    total = int(edit["score"][-1]["end"] * SR)

    mid, raw = out / "music.mid", out / "music.raw.wav"
    mid.parent.mkdir(parents=True, exist_ok=True)
    mid.write_bytes(midi(compose(edit["score"], edit.get("transpose", 0))))
    subprocess.run(["fluidsynth", "-ni", "-q", "-g", "0.6", "-r", str(SR), "-F", str(raw), SOUNDFONT, str(mid)], check=True, stdout=subprocess.DEVNULL)
    with wave.open(str(raw)) as w:
        music = np.frombuffer(w.readframes(w.getnframes()), "<i2").reshape(-1, 2) / 32768
    music = np.pad(music, ((0, max(0, total - len(music))), (0, 0)))[:total].copy()
    fade = int(1.2 * SR)
    music[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5
    save(out / "music.wav", music / np.abs(music).max() * 0.7)
    mid.unlink()
    raw.unlink()

    track = np.zeros((total, 2))
    for cue in edit.get("sfx", []):
        x = SFX[cue["name"]](cue)
        x = x / np.abs(x).max() * 10 ** (cue.get("gain", -16) / 20)
        i = round(cue["at"] * SR)
        x = x[: total - i]
        track[i : i + len(x)] += x[:, None]
    save(out / "sfx.wav", track)
    print(f"music.wav y sfx.wav: {total / SR:.2f} s, {len(edit.get('sfx', []))} efectos")


main()
