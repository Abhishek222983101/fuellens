#!/usr/bin/env bash
# Waits for the network, then: push, verify deploy, run the vision pipeline, commit and push results. Logs to /tmp/autopilot.log
cd ~/innomax-fuellens; L=/tmp/autopilot.log; exec >>$L 2>&1; echo "== start $(date)"
until curl -s -m 8 -o /dev/null https://github.com; do sleep 30; done; echo "net up $(date)"
git add -A; git diff --cached --quiet || git commit -q -m "Supplier and CCTS pages, conformal + ACI, signed-ingest verifier, evaluation report, e2e for new pages"
for i in 1 2 3 4 5; do git push -q origin main && { echo "pushed"; break; } || sleep 20; done
sleep 90; echo "site: $(curl -s -o /dev/null -m 15 -w '%{http_code}' https://fuellens.vercel.app)"; (cd apps/web && timeout 90 pnpm dlx vercel ls --yes 2>&1 | head -6)
echo "== vision"; bash ml/vision/run.sh; echo "vision exit $?"
git add -A; git diff --cached --quiet || git commit -q -m "Vision baseline on WoodChip-MC: metrics, conformal coverage, cross-source test"
git push -q origin main && echo "pushed results"; echo "== done $(date)"
