#!/bin/bash
# Prove dell'app in un browser vero (Playwright). Uso: test/run.sh [nomi…]; senza nomi le fa tutte, quattro alla volta.
# APP=cartella prova un'altra copia del sito. Quelle online usano solo l'emulatore di Firebase (vedi README.md): senza emulatore si saltano.
cd "$(dirname "$0")"; export APP="$(cd "${APP:-..}" && pwd)"; mkdir -p out
ONLINE=" cloud1 live3 chat3 bk rema v144 v155 v158 sfide "
L=("$@"); [ $# = 0 ] && L=(cloud1 train1 tour avvio bull live3 score v138 $(ls *.js | sed 's/\.js$//' | grep -vxE 'cloud1|train1|tour|avvio|bull|live3|score|v138')) # prima le più lunghe
if (exec 3<>/dev/tcp/127.0.0.1/8765) 2>/dev/null; then echo "La porta 8765 è occupata: chiudi il server che la usa."; exit 2; fi
(cd "$APP" && exec python3 -m http.server 8765 >/dev/null 2>&1) & SRV=$!; trap 'kill $SRV 2>/dev/null' EXIT; sleep 1
EMU=0; (exec 3<>/dev/tcp/127.0.0.1/8085) 2>/dev/null && EMU=1
GO=(); for t in "${L[@]}"; do if [ $EMU = 0 ] && [[ "$ONLINE" == *" $t "* ]]; then echo "saltata $t (serve l'emulatore)"; else GO+=("$t"); fi; done
one(){ s=$(date +%s); timeout 170 node "$1.js" > "out/$1.log" 2>&1; c=$?; n=$(grep -c "^NO\|falliti [1-9]\|Error\|errori \[ '" "out/$1.log"); [ $c = 0 ] && [ $n = 0 ] && r=ok || r="ERRORE (esito $c, segnali $n: test/out/$1.log)"; echo "$1 $(( $(date +%s)-s ))s $r"; }
export -f one; printf '%s\n' "${GO[@]}" | xargs -P 4 -I{} bash -c 'one {}' | tee out/esito.txt
if grep -q ERRORE out/esito.txt; then exit 1; fi; echo "Tutte passate: ${#GO[@]}"
