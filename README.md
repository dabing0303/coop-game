# 小遊戲大廳

朋友之間連線玩的網頁小遊戲。沒有伺服器：開房的人的瀏覽器就是主機，其他人直接連過去。
打包後只有一個 `index.html`，放到 GitHub Pages 就能玩。

## 資料夾

| 位置 | 內容 |
|---|---|
| `shell/` | 大廳、開房、連線、斷線重連、切換遊戲（`net.js` 是連線套件的入口，`01`～`10` 依序合併；大逃殺也還在這裡，網址加 `#all` 才看得到） |
| `engine/` | 所有遊戲共用：地圖產生、尋路、場景美術、人物、特效、音效、按鍵、視野、任務、待機室、連線平滑 |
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
| `view.js`、`hud.js` | 畫面 `render`、介面 `hud`、結算 `showEnd` |
| `lobby.js` | `drawPick` 待機室右邊那塊、`fromGuest` 處理朋友的選擇 |
| `rules.html`、`style.css` | 規則說明、額外樣式 |

`GAME` 是引擎會來問的事：

| 項目 | 意思 |
|---|---|
| `mouseWalk` | 按住左鍵是不是走路 |
| `sides` | 兩邊的名稱和強度說明 |
| `groups()` | 玩家名單分幾組：`{side, title, note, ps, empty, tag, btn…}` |
| `spec`、`keyCols`、`confCols` | 觀戰選項、按鍵和設定視窗怎麼分欄 |
| `drawPick(M)` | 待機室右邊：把陣營、角色、說明交給 `drawPicker`，每款遊戲版面就會一樣 |
| `seize()` | 斷線的人回來接手時要清掉的 AI 狀態 |
| `fixConf`、`confMax`、`presetConf` | 可省略：設定的額外限制和連動 |
| `save`、`load`、`onLeft`、`release` | 可省略：待機室額外的資料，切換遊戲時會記住 |

## 注意

- 一款遊戲的程式和引擎在同一個範圍裡，可以直接互相呼叫，所以名字不能重複（打包會擋）。
- 改 `engine/` 會影響所有遊戲，改完要跑全部測試。
- 只有房主計算規則，朋友端只送操作、收結果；特效和音效用 `sfx`、`fxP`、`addLog` 這些函式，會自動傳給朋友。
