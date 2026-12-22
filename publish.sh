#!/bin/bash
set -eu
cd "$(dirname "$0")"
python3 build.py
git add public/measure.js schema.sql wrangler.example.json worker.js ANALYTICS.md research/*.md public/*.html public/style.css public/orbit.svg public/robots.txt public/sitemap.xml public/papers.json public/RSI100.csv public/RSI100.ris README.md build.py publish.sh
git diff --cached --quiet || git commit -m "${1:-Update RSI Club research}"
git push -u origin main
if command -v wrangler >/dev/null; then wrangler deploy --config wrangler.json; else npx --yes wrangler@4 deploy --config wrangler.json; fi
