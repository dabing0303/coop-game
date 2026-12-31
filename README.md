# 小遊戲大廳

朋友之間連線玩的網頁小遊戲。沒有伺服器：開房的人的瀏覽器就是主機，其他人直接連過去。
打包後只有一個 `index.html`，放到 GitHub Pages 就能玩。

## 資料夾

| 位置 | 內容 |
|---|---|
| `shell/` | 大廳、開房、連線、斷線重連、切換遊戲（`net.js` 是連線套件的入口，`01`～`03` 依序合併） |
| `engine/map.js`、`engine/shrine.js`、`engine/park.js` | 地圖：`map.js` 是洋館和共用的部分（任務、出口、出生點），`shrine.js` 是神社、`park.js` 是廢棄遊樂園的格局和畫面、`train.js` 是環園小火車（位置只由比賽時間算出，不用傳）（檔案開頭寫了「能不能走要看得出來」的畫法規則）。`grid` 給規則用，`FL`／`OB` 是神社每一格的外觀。平衡不對時先調地圖（掩體、缺口、開闊度），不要改職業 |
| `news.json` | 更新公告，一次上版一個項目，最新的放最上面，今天以前的同一天會自動合併，超過 7 天的不顯示（最新的一定會留著）。還沒上版的 `v` 留空白：本地顯示「未上版」，放上網站自動顯示版號；下次開始改東西時，再把上一個項目的 `v` 填成那次的版號 |
| `engine/` | 所有遊戲共用：地圖產生、尋路、場景美術、人物、特效、音效、按鍵、視野、任務、待機室、連線平滑、碰撞、鬼的攻擊、AI 走路、開場和結算；`weapons.js` 是武器和格子、`moves.js` 是共用招式、`zart.js` 是殭屍外型，`game.json` 的 `use` 有寫才載入 |
| `games/遊戲代號/` | 每款遊戲自己的規則、AI、畫面、介面、設定 |
| `test/` | 自動測試 |
| `build.mjs` | 打包 |

## 指令

    npm install                          第一次要裝
    node build.mjs                       打包成 index.html
    node build.mjs --test                另外產生測試用的頁面
    bash test/run.sh                     跑全部連線測試（要 python 的 playwright 和 Chrome）
    bash test/run.sh perf                流暢度、流量、記憶體
    python3 test/balance.py zombie 100   全 AI 對打看勝率
    python3 test/classes.py 240          厲鬼逃脫每個職業的逃脫率、每種鬼的強弱
    python3 test/hideai.py 40            躲鬼任務的勝率和每種任務成功率
    python3 test/idle.py 40              紅藍對戰的 AI 有沒有站著發呆
    python3 test/warai.py 100 '{"mode":1}'  紅藍對戰的勝率（mode 0 殲滅、1 守護）

打包時會檢查打錯的名字，並指出是哪個檔案第幾行；有問題就不會產生檔案。

## 新增一款遊戲

1. 複製最接近的資料夾，例如 `games/zombie` → `games/新代號`
2. 改 `game.json`：`name` 名稱、`desc` 說明、`order` 排序、`store` 存檔代號（每款不能重複）
3. 改裡面的檔案，`node build.mjs`。待機室的遊戲分頁會自動多一個

每款遊戲的檔案（沒用到的可以不要有）：

| 檔案 | 內容 |
|---|---|
| `config.js` | 數值、按鍵 `ACT`、房主設定 `CF`、`GAME`（見下表），最先載入 |
| `sim.js` | 開局 `startMatch` 和每一步的規則 `step(dt)`，只有房主會跑 |
| `ai.js` | 電腦玩家 |
| `input.js` | `readLocal` 讀按鍵 |
| `net.js` | 快照：`goMsg`／`buildReplica` 開局、`snapMsg`／`applySnap` 每秒約 20 次、`applyIn` 收操作、`clientTick` 朋友端每一格 |
| `art.js` | 這款自己的圖案（例如厲鬼逃脫的五種鬼） |
| `view.js`、`hud.js` | 畫面 `render`、介面 `hud`、結算 `showEnd` |
| `lobby.js` | `drawPick` 待機室右邊那塊、`fromGuest` 處理朋友的選擇 |
| `rules.html`、`style.css` | 規則說明、額外樣式 |

`GAME` 是引擎會來問的事：

| 項目 | 意思 |
|---|---|
| `alt`、`atk` | 說明文字：鍵盤移動時右鍵做什麼、攻擊鍵做什麼（預設「攻擊」） |
| `claw` | 有鬼的遊戲必填：`prey`、`can`、`reach`、`hit`、`no`，揮爪和碰撞由 `engine/body.js` 處理 |
| `solid` | 可省略：碰撞的例外（`who`、`skip`、`extra`）；房主的「友軍碰撞」開關每款自動有 |
| `power` | 兩邊的名稱和強度項目（遊戲設定的「強度」分頁自動產生），規則裡用 `pw('h','sp')` 取等級 |
| `groups()` | 玩家名單分幾組：`{side, title, note, ps, empty, tag, btn…}` |
| `confSum(c)` | 可省略：設定視窗下面那行說明 |
| `spec`、`keyCols`、`confCols` | 觀戰選項（空的就不顯示）、按鍵和設定視窗怎麼分欄 |
| `drawPick(M)` | 待機室右邊：把陣營、角色、說明交給 `drawPicker`，每款遊戲版面就會一樣 |
| `seize()` | 斷線的人回來接手時要清掉的 AI 狀態 |
| `fixConf`、`confMax` | 可省略：設定的額外限制 |
| `minTotal()` | 目前房裡的真人最少需要的總人數 |
| `recKeys`、`rec(c)` | 改了哪些設定要跟著換建議值、建議值是多少（用 AI 對打調到約五成） |
| `save`、`load`、`onLeft`、`release` | 可省略：待機室額外的資料，切換遊戲時會記住 |

## 操作規範：每款一樣

- 移動方式由玩家在「操作按鍵」選：鍵盤、滑鼠左鍵、滑鼠右鍵，遊戲中按 M 切換，所有遊戲共用同一個設定。
- 按鍵也是所有遊戲共用一份（`engine/input.js` 的 `KEYS`）：E 互動、空白鍵招牌技能、Q／R 第二三招、F 道具或交換、G 丟掉、1～4 換格。遊戲的 `ACT` 寫 `[說明, 哪一組, KEYS 的名字]`，不要自己指定按鍵。
- 攻擊讀 `pressed.atk`（按一下）和 `mouse.on`（按著），鍵盤移動時的右鍵是 `pressed.alt`；不要自己寫 `mousedown`。
- 畫面上要顯示攻擊鍵時用 `atkKey()`，說明頁用 `<b data-ms="atk">`。
- 所有的鬼：攻擊鍵揮爪，身體碰到也算攻擊，兩種共用冷卻。
- 厲鬼逃脫的鬼打中人之後呼叫 `hitDone(鬼)`：遲緩 3 秒（速度、視野變差，不會停住），數值在 `engine/body.js` 的 `HIT`。別款要用也可以呼叫。

## AI 規範：一律仿真人

所有遊戲的 AI 都要照真人的方式玩，不能靠電腦的優勢，平衡數值也要用這種 AI 去調。工具在 `engine/human.js`：

| 函式 | 用途 |
|---|---|
| `handOf(u)` | 每個 AI 的手感（新手到熟手），反應、準度、連點速度都不同 |
| `noticed(u, 看得到的人, 忙不忙)` | 看到之後要過一段反應時間才算注意到，背後和忙的時候更慢 |
| `aimAtMan(u, 對象)`、`sawAt` | 瞄準會飄、會慢半拍，移動中更不準 |
| `clickNow(u)` | 按滑鼠有節奏，不會每一格都剛好按到 |
| `remembers(u, 東西, 看得到嗎)` | 只知道自己看過的東西在哪裡 |

- 視野、聽到的聲音、小地圖資訊要跟同陣營的玩家一樣，不能隔牆知道位置。
- 決定不要每一格都重算；偶爾要判斷錯。
- 平衡只用預設局當依據（厲鬼 16 人、殭屍 14 人 1 隻王、躲鬼任務 12 人 2 隻鬼、紅藍對戰 16 人（一回合）），其他人數用建議值表按比例推算，不逐一測。先交出能玩的版本，再調數值。
- 目標：反應約 0.3～0.8 秒、槍的命中率五到六成、AI 對打勝率約五成，再請真人試玩確認手感。

## 注意

- 一款遊戲的程式和引擎在同一個範圍裡，可以直接互相呼叫，所以名字不能重複（打包會擋）。
- 改 `engine/` 會影響所有遊戲，改完要跑全部測試。
- 只有房主計算規則，朋友端只送操作、收結果；特效和音效用 `sfx`、`fxP`、`addLog` 這些函式，會自動傳給朋友。
- 選單的封面圖是 `games/<遊戲>/cover.webp`（沒有就顯示 ?），用 `python3 test/covers.py` 重畫。新地圖：在 `engine/map.js` 的 `MAPS` 加一行，選單會自動出現。
- 比賽結束呼叫 `finale()`（房主）：鏡頭拉近 `G.fall`（最後一個倒下或逃出去的人，用 `fell(人)` 記住），約 2.3 秒後進結算。每款在 `GAME.finale` 決定大字、小字、顏色。

## 語言和字體大小（i18n/）
- 程式裡的文字一律寫中文，連線傳的也是中文；`i18n/ui.js` 在顯示的那一刻翻成英文，所以朋友之間可以各用各的語言。
- 英文放在 `i18n/en.json`，會變動的部分寫 `{}`，語序不同時用 `{0}`、`{1}`。
- 新增文字後跑 `node i18n/extract.mjs --missing`，會列出還沒翻的句子；`bash test/run.sh lang lang2` 檢查實際畫面。
- 字級寫一般的 px 就好，打包時會自動乘上「字體大小」。

## 聲音（engine/audio.js）
- 全部即時合成，沒有音檔。`snd('名字',誰,幾格內聽得到,太遠要不要有回音)` 放有名字的音效，`sfx(...)` 放單音提示。
- 公平原則：隔著牆聽得到腳步的只有 `GAME.near` 給的對手，範圍跟心跳聲一樣；環境音裡刻意沒有腳步聲。
- 新增或修改音效後跑 `python3 test/soundcal.py` 校正音量，再用 `bash test/run.sh sound` 檢查。

改了地圖畫面或加新地圖後，跑 `python3 test/mapshots.py` 重拍選單預覽圖（存在 `engine/maps/`），再打包。

開發中的遊戲：在 `game.json` 加 `"dev":true`，公告寫在同一個檔案的 `news`，英文放同一個資料夾的 `en.json`。`node build.mjs` 會包進去給自己測，`node build.mjs --release` 上版時會整款拿掉。
