cd "$(dirname "$0")";cat src/main.head.js src/main.tail.js src/main.vid.js src/main.one.js src/main.end.js>src/main.js;npx esbuild src/main.js --bundle --outfile=www/b.js --log-level=warning
