#!/bin/bash
cd "$(dirname "$0")" && npx esbuild src/main.js --bundle --minify --outfile=www/b.js --log-level=warning
