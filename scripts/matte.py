#!/usr/bin/env python3
"""Separa a la persona del fondo para poner títulos detrás de ella.

Uso: python scripts/matte.py toma.mp4 recorte.webm --model .models/rvm/rvm.onnx [--start 0 --end 4.3]
Salida: WebM VP9 con transparencia y los mismos fps que la toma; el segundo 0 es --start.
Requiere onnxruntime, opencv y numpy. Modelo (GPL-3.0, se usa como herramienta y no se distribuye):
  github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx
"""
import argparse
import subprocess

import cv2
import numpy as np
import onnxruntime as ort


def main():
    p = argparse.ArgumentParser()
    p.add_argument("input")
    p.add_argument("output")
    p.add_argument("--model", required=True)
    p.add_argument("--start", type=float, default=0)
    p.add_argument("--end", type=float)
    a = p.parse_args()
    video = cv2.VideoCapture(a.input)
    fps = video.get(cv2.CAP_PROP_FPS)
    w, h = (int(video.get(k)) for k in (cv2.CAP_PROP_FRAME_WIDTH, cv2.CAP_PROP_FRAME_HEIGHT))
    first, last = round(a.start * fps), round(a.end * fps) if a.end else int(video.get(cv2.CAP_PROP_FRAME_COUNT))
    model = ort.InferenceSession(a.model, providers=["CPUExecutionProvider"])
    ratio = np.array([512 / max(w, h)], np.float32)
    memory = [np.zeros((1, 1, 1, 1), np.float32)] * 4
    out = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{w}x{h}", "-r", str(fps), "-i", "-",
         "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuva420p", "-c:v", "libvpx-vp9", "-crf", "18", "-b:v", "0", "-deadline", "realtime", "-cpu-used", "5",
         "-row-mt", "1", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", a.output], stdin=subprocess.PIPE)
    count = 0
    # Arranca un poco antes para que la memoria del modelo esté estable en el primer fotograma útil.
    warm = max(0, first - 15)
    for _ in range(warm):
        video.grab()
    for i in range(warm, last):
        ok, frame = video.read()
        if not ok:
            break
        src = frame[:, :, ::-1].transpose(2, 0, 1)[None].astype(np.float32) / 255
        fgr, pha, *memory = model.run(None, {"src": src, **{f"r{k + 1}i": m for k, m in enumerate(memory)}, "downsample_ratio": ratio})
        if i < first:
            continue
        rgba = np.concatenate([fgr[0].transpose(1, 2, 0)[:, :, ::-1], pha[0].transpose(1, 2, 0)], 2)
        out.stdin.write((rgba.clip(0, 1) * 255).round().astype(np.uint8).tobytes())
        count += 1
    out.stdin.close()
    if out.wait():
        raise SystemExit("FFmpeg falló al escribir el recorte")
    print(f"{count} fotogramas con transparencia")


if __name__ == "__main__":
    main()
