#!/bin/bash
# bash setup.sh <new project dir> : copy the engine, install three, esbuild and the Python packages there
set -e; H=$(cd "$(dirname "$0")" && pwd); mkdir -p "$1"; [ -z "$(ls -A "$1")" ] || { echo "folder is not empty: $1"; exit 1; }
cp -r "$H"/. "$1"; cd "$1"; mkdir -p fr out mus; npm install --silent --no-audit --no-fund & python3 -m venv --system-site-packages py; py/bin/pip -q install numpy scipy pillow; wait; bash build.sh; echo ready
