#!/bin/bash
# Rebuilds index.html from the pieces in src/.
set -e
cd "$(dirname "$0")"
mkdir -p build
python3 - <<'PY'
s = open('src/game.js').read()
i = s.index('var _f = class {')
j = s.index('var mf = `deadlight_highway_stats_v1`;')
eng = ''.join(open(f'src/engine{k}.js').read() for k in range(1, 6))
open('build/game_new.js', 'w').write(s[:j] + open('src/addons.js').read() + '\n' + s[j:i] + eng)
PY
cat src/p1.js build/game_new.js src/p3.js > build/full.js
node --check build/full.js
cat src/head.html build/full.js src/tail.html > index.html
ls -la index.html
