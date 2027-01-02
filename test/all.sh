#!/bin/bash
# 功能測試一次跑完，可以中斷續跑：bash test/all.sh 標籤 [這次最多幾秒=520]
# 每項的結果記在 test/out/night/標籤-func.log；失敗的自動重跑一次，兩次都失敗才算失敗，只失敗一次記成「不穩」
cd "$(dirname "$0")"; mkdir -p out/night; L=out/night/${1:?要給標籤}-func.log; touch "$L"; END=$((SECONDS+${2:-520}))
A="locked ghost zombie kings toxic newrole newcam draw total collide power hide war rounds guns control keys switch flash begin watch reconnect invite news lang lang2 sound shrine rand finale full film moves newghost mmstyle warfin muzzle tips touch phone uisize perks perknet rof mag facing board viptool vipnet grab park train rides samemap mapconf lite perf $([ -e escort.html ] && echo escort escmis)"
bad(){ echo "$1" | grep -E "ERR|Traceback|Error:|結束碼 [1-9]" | cut -c1-220; }
for t in $A; do grep -q "^[^ ]* $t\b" "$L" && continue; [ $SECONDS -ge $END ] && { echo "時間到，再跑一次會接著跑"; break; }
  o=$(bash run.sh $t 2>&1); e=$(bad "$o"); n=$(echo "$o" | grep -c "^OK")
  if [ -z "$e" ]; then echo "通過 $t $n" >> "$L"; else o=$(bash run.sh $t 2>&1); f=$(bad "$o"); [ -z "$f" ] && echo "不穩 $t｜$(echo $e)" >> "$L" || echo "失敗 $t｜$(echo $f)" >> "$L"; fi; done
echo "通過 $(grep -c ^通過 "$L")、不穩 $(grep -c ^不穩 "$L")、失敗 $(grep -c ^失敗 "$L")，共 $(echo $A | wc -w) 項"; grep -v ^通過 "$L"
