#!/usr/bin/env bash
# Instala la transcripción local: entorno Python y modelo Parakeet v3 (466 MB, CC BY 4.0). Gratis, sin cuenta.
set -euo pipefail
cd "$(dirname "$0")/.."
sha=a2bc508667e1016024d4a335627c1f3d866a0b9e70a2279fed299b18e756e3d1
url=https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8.tar.bz2
dest=.models/parakeet-tdt-0.6b-v3-int8

[ -d .venv ] || python3 -m venv .venv
.venv/bin/pip install -q -r requirements.txt
if [ ! -f "$dest/encoder.int8.onnx" ]; then
  tmp=$(mktemp -d .models-XXXX)
  trap 'rm -rf "$tmp"' EXIT
  curl -fsSL --retry 3 "$url" -o "$tmp/model.tar.bz2"
  echo "$sha  $tmp/model.tar.bz2" | sha256sum -c -
  mkdir -p "$tmp/x" .models
  tar xjf "$tmp/model.tar.bz2" -C "$tmp/x" --strip-components=1
  mv "$tmp/x" "$dest"
fi
echo "Listo: .venv/bin/python scripts/transcribe.py entrada.mp4 salida.json --model $dest"
