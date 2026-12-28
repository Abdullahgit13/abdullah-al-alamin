#!/bin/sh
# Writes src/world.min.js from src/world.js (needs npx terser, fetched from npm).
cd "$(dirname "$0")/.." && npx --yes terser src/world.js -c passes=3 -m -o src/world.min.js && wc -c src/world.min.js
