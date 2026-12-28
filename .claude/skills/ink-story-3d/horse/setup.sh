#!/bin/bash
# bash setup.sh <new empty folder> : copies the film, installs packages, gets the photo textures (CC0), builds. PH=<folder> reuses textures already fetched
set -e; H=$(cd "$(dirname "$0")" && pwd); mkdir -p "$1"; [ -z "$(ls -A "$1")" ] || { echo "folder is not empty: $1"; exit 1; }
cp -r "$H"/. "$1"; cp "$H"/../project/package.json "$1"; cp "$H"/../project/www/mo.ttf "$H"/../project/www/FONT-LICENSE.txt "$1"/www/
cd "$1"; mkdir -p out; npm install --silent --no-audit --no-fund; python3 -m venv --system-site-packages py; py/bin/pip -q install numpy scipy pillow
if [ -n "$PH" ]; then rm -r www/ph; ln -s "$PH" www/ph; else py/bin/python textures.py; fi
bash build.sh; echo ready
