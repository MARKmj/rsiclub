#!/bin/bash
set -eu
cd "$(dirname "$0")"
python3 build.py
git add public/index.html public/papers.json public/RSI100.csv public/RSI100.ris README.md build.py publish.sh
git diff --cached --quiet || git commit -m "${1:-Update RSI Club research}"
git push -u origin main
npx --yes wrangler@4 deploy --config wrangler.json
