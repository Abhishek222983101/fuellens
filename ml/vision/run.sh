#!/usr/bin/env bash
# Installs CPU torch in a venv (disk-aware), runs the pipeline. Usage: bash ml/vision/run.sh
set -e; cd "$(dirname "$0")/../.."
free_gb=$(df -BG --output=avail ~ | tail -1 | tr -dc 0-9); [ "$free_gb" -lt 4 ] && { echo "need >=5 GB free, have $free_gb"; exit 4; }
[ -d ml/.venv ] || uv venv ml/.venv --python 3.12
uv pip install -q --python ml/.venv/bin/python torch torchvision --index-url https://download.pytorch.org/whl/cpu
uv pip install -q --python ml/.venv/bin/python pillow numpy
ml/.venv/bin/python ml/vision/pipeline.py
