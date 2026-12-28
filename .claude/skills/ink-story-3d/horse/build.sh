# src/*.js -> src/main.js -> www/b.js
cd "$(dirname "$0")";python3 -c "s=open('src/h.film.js').read().replace('FILMDATA',open('src/film.json').read(),1);open('src/h.film_.js','w').write(s)"
F="r.load r.end r.help h.sets h.outs h.pics h.fx h.move h.act1 h.act2 h.cam h.sub h.film_ h.poster";L="";for f in $F;do [ -f src/$f.js ]&&L="$L src/$f.js";done
(grep -h "^import" src/r.head.js src/r.load.js;grep -hv "^import" src/r.head.js;grep -hv "^import" $L)>src/main.js;npx esbuild src/main.js --bundle --format=esm --target=esnext --outfile=${OUT:-www/b.js} --log-level=warning
