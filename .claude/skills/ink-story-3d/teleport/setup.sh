#!/bin/bash
# bash setup.sh <new empty folder> : copies this film, installs packages, gets the photo textures (CC0, about 220 MB), builds
set -e; H=$(cd "$(dirname "$0")" && pwd); mkdir -p "$1"; [ -z "$(ls -A "$1")" ] || { echo "folder is not empty: $1"; exit 1; }
cp -r "$H"/. "$1"; cp "$H"/../project/package.json "$1"; cp "$H"/../project/www/mo.ttf "$H"/../project/www/FONT-LICENSE.txt "$1"/www/
cd "$1"; mkdir -p out; npm install --silent --no-audit --no-fund & python3 -m venv --system-site-packages py; py/bin/pip -q install numpy scipy pillow & [ -n "$PH" ] && ln -s "$PH" www/ph || python3 fetch_ph.py; wait; bash build.sh; echo ready
