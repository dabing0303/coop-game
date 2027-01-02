#!/bin/bash
# bash test/run.sh          跑全部測試
# bash test/run.sh zombie   只跑一個
cd "$(dirname "$0")" && mkdir -p out
node relays.cjs </dev/null >/dev/null 2>&1 & R=$!; trap 'kill $R 2>/dev/null; rm -f aud*.html' EXIT; sleep 2
for t in ${@:-locked ghost zombie kings toxic newrole newcam draw total collide power hide war rounds guns control keys switch flash begin watch reconnect invite news lang lang2 sound shrine rand finale full film moves newghost mmstyle warfin muzzle tips touch phone uisize perks perknet rof mag facing board viptool vipnet grab $([ -e escort.html ] && echo escort escmis)}; do echo "━━ $t"; timeout 240 python3 $t.py </dev/null 2>&1; echo "（結束碼 $?）"; done
