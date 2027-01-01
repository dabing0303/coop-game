#!/bin/bash
# bash test/pick.sh [線上版資料夾]   比對改了哪些檔案，列出上版前要跑的測試（大改＝ALL，跑整套）
# 用法：t=$(bash test/pick.sh); [ "$t" = ALL ] && bash test/run.sh || bash test/run.sh $t
cd "$(dirname "$0")/.."; LIVE=${1:-../coop-game}
F=$(diff -rq -x node_modules -x out -x '*.html' -x .git -x __pycache__ -x .gitignore "$LIVE" . | sed -E "s#^Files (.*) and \./(.*) differ#\2#; s#^Only in \./?([^:]*): (.*)#\1/\2#; s#^Only in $LIVE/?([^:]*): (.*)#\1/\2#; s#^/##")
diff -q "$LIVE/engine/page.html" engine/page.html >/dev/null || F="$F"$'\n'engine/page.html
diff -q "$LIVE/shell/page.html" shell/page.html >/dev/null || F="$F"$'\n'shell/page.html
for r in games/*/rules.html; do [ -e "$LIVE/$r" ] && ! diff -q "$LIVE/$r" "$r" >/dev/null && F="$F"$'\n'$r; done
T="reconnect locked"; big=; n=0
for f in $F; do
  g=$(echo "$f" | cut -d/ -f2)
  [ "${f%%/*}" = games ] && grep -qs '"dev": *true' "games/$g/game.json" && continue      # 開發中的不上版
  case $f in
    README.md|test|test/*|*cover.webp) ;;
    news.json) T="$T news lang";;
    i18n/en.json) T="$T lang lang2 tips";;
    games/ghost|games/zombie|games/hide|games/war) big="整款新增或刪除 $f";;
    games/ghost/*) T="$T ghost newghost newrole newcam moves tips lang finale"; n=$((n+1));;
    games/zombie/*) T="$T zombie kings toxic moves guns draw tips lang finale"; n=$((n+1));;
    games/hide/*) T="$T hide tips lang finale"; n=$((n+1));;
    games/war/*) T="$T war rounds guns warfin muzzle tips lang finale"; n=$((n+1));;
    games/*) big="新遊戲 $f";;
    engine/rules.js) big="訂死的數值";;
    engine/audio.js) T="$T sound";;
    engine/weapons.js) T="$T guns muzzle zombie war tips";;
    engine/moves.js) T="$T moves toxic kings newghost";;
    engine/zart.js) T="$T zombie kings";;
    engine/shrine.js) T="$T shrine";;
    engine/park.js|engine/rides.js|engine/train.js) T="$T park rides train";;
    engine/ui.js|engine/base.css|engine/page.html) T="$T ghost zombie hide war keys control mmstyle tips lang2 news";;
    engine/view.js|engine/fx.js|engine/cast.js|engine/scene.js) T="$T ghost zombie hide war finale mmstyle film";;
    engine/lobby.js) T="$T total power switch rounds invite begin";;
    *) big="共用核心或連線 $f";;      # core、net、map、path、body、shell、build 等
  esac
done
[ $n -gt 15 ] && big="遊戲檔案改了 $n 個"
if [ -n "$big" ]; then echo "大改（$big）→ 跑整套" >&2; echo ALL; else echo "小改 → 只跑相關" >&2; echo $T | tr ' ' '\n' | awk '!s[$0]++' | xargs; fi
