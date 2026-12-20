#!/usr/bin/env bash
cd ~/innomax-fuellens; exec >>/tmp/autopilot3.log 2>&1; echo "== start $(date)"
until curl -s -m 8 -o /dev/null https://zenodo.org && curl -s -m 8 -o /dev/null https://pypi.org && curl -s -m 8 -o /dev/null https://github.com; do sleep 30; done
rm -rf ml/.venv; df -h ~ | tail -1
for attempt in 1 2 3 4 5 6; do bash ml/vision/run.sh && { ok=1; break; }; rc=$?; echo "run exit $rc (attempt $attempt)"; [ $rc -eq 3 -o $rc -eq 4 ] && break; sleep 60; done
du -sh ml/.venv 2>/dev/null; df -h ~ | tail -1
git add -A; git diff --cached --quiet || git commit -q -m "Vision baseline on WoodChip-MC: metrics, conformal coverage, cross-source test"
for i in 1 2 3 4 5 6; do git push -q origin main && { echo pushed; break; } || sleep 30; done; echo "== done $(date) ok=${ok:-0}"
