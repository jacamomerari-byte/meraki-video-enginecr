#!/usr/bin/env python3
"""Localiza cara y manos en una toma para no taparlas con texto o gráficos.

Uso: python scripts/subject_zones.py toma.mp4 zonas.json --models .models/mediapipe [--fps 5]
Requiere requirements-vision.txt, libegl1 y libgles2 (apt) y dos modelos de storage.googleapis.com/mediapipe-models:
  face.tflite = face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite
  hands.task  = hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task
Salida: [{"t": s, "face": [x0,y0,x1,y1] | null, "hands": [[...], ...]}] en proporción del cuadro (0 a 1).
La caja de cara se amplía para incluir frente y cabello. Solo mide posición: no identifica a nadie.
"""
import argparse
import json

import cv2
import mediapipe as mp
from mediapipe.tasks.python import BaseOptions, vision


def main():
    p = argparse.ArgumentParser()
    p.add_argument("input")
    p.add_argument("output")
    p.add_argument("--models", required=True)
    p.add_argument("--fps", type=float, default=5)
    a = p.parse_args()
    faces = vision.FaceDetector.create_from_options(vision.FaceDetectorOptions(
        base_options=BaseOptions(model_asset_path=f"{a.models}/face.tflite")))
    hands = vision.HandLandmarker.create_from_options(vision.HandLandmarkerOptions(
        base_options=BaseOptions(model_asset_path=f"{a.models}/hands.task"), num_hands=2,
        min_hand_detection_confidence=0.3))
    video = cv2.VideoCapture(a.input)
    step = max(1, round(video.get(cv2.CAP_PROP_FPS) / a.fps))
    rows, i = [], 0
    while video.grab():
        if i % step == 0:
            _, frame = video.retrieve()
            h, w = frame.shape[:2]
            image = mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
            face = None
            found = faces.detect(image).detections
            if found:
                b = max(found, key=lambda d: d.categories[0].score).bounding_box
                face = [b.origin_x / w - 0.03, (b.origin_y - 0.45 * b.height) / h,
                        (b.origin_x + b.width) / w + 0.03, (b.origin_y + 1.1 * b.height) / h]
            boxes = [[min(q.x for q in m), min(q.y for q in m), max(q.x for q in m), max(q.y for q in m)]
                     for m in hands.detect(image).hand_landmarks]
            rows.append({"t": round(i / video.get(cv2.CAP_PROP_FPS), 3),
                         "face": face and [round(v, 4) for v in face],
                         "hands": [[round(v, 4) for v in b] for b in boxes]})
        i += 1
    with open(a.output, "w") as f:
        json.dump(rows, f)
    print(f"{len(rows)} muestras · cara en {sum(r['face'] is not None for r in rows)} · manos en {sum(bool(r['hands']) for r in rows)}")


if __name__ == "__main__":
    main()
