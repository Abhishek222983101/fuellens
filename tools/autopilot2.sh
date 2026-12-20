#!/usr/bin/env bash
cd ~/innomax-fuellens; exec >>/tmp/autopilot2.log 2>&1; echo "== start $(date)"
for attempt in $(seq 1 40); do
  until curl -s -m 8 -o /dev/null https://zenodo.org && curl -s -m 8 -o /dev/null https://github.com; do sleep 30; done
  ml/.venv/bin/python ml/vision/pipeline.py && { ok=1; break; }; rc=$?; echo "pipeline exit $rc (attempt $attempt)"; [ $rc -eq 3 ] && break; sleep 30
done
git add -A; git diff --cached --quiet || git commit -q -m "Vision baseline on WoodChip-MC: metrics, conformal coverage, cross-source test"
for i in 1 2 3 4 5 6; do git push -q origin main && { echo pushed; break; } || sleep 30; done; echo "== done $(date) ok=${ok:-0}"
