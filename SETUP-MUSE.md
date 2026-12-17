# 在新環境啟動（給 Muse 與 Claude 娘看的交接說明）

目標：把「自動化貼文」在新 Muse 帳號上跑起來。**只寫貼文，不自動發佈**，發佈要老師明確說了才動。

## 老師要提供的東西（直接貼進檔案，不要貼進對話或倉庫）
1. 複製 `settings.example.json` 成 `data/settings.json`，填入：
   - LLM：`baseUrl`、`model`、`apiKey`（也可改用環境變數 `LLM_BASE_URL`、`LLM_MODEL`、`LLM_API_KEY`）
   - Notion：`notion.token`（要用 Notion 才填）
   - Meta：`appId`、`appSecret`、`pageId`、`pageToken`、`userToken`、`igUserId`、`threadsUserId`、`threadsToken`（要發佈才填，沒填就只能寫稿）
2. `data/` 整個資料夾和 `文案撰寫規範.md` 是老師的私人內容，不在倉庫裡，要另外放進來（走 Google Drive「貼文庫」）。

## Muse 要做的
1. clone 這個倉庫。
2. 讀 `README.md`、`CLAUDE.md`（寫貼文的流程與硬規則）。
3. `npm install`（根目錄與 `web/`），`pip install -r tools/requirements.txt`。
4. 啟動：看 `tools/start.ps1` 或 README 的啟動指令。
5. 先用一則已存在的素材試寫，`check` 過了再 `write`，把全文和待補回報老師。

## 規矩
- 金鑰、token、密碼不進倉庫、不進對話、不進回報。
- `data/` 與 `文案撰寫規範.md` 不進倉庫。
- 不自動發佈；排程發佈要老師明確說開才開。
- 不編造、不劇透；硬規則見 `CLAUDE.md`。

## Claude 娘的角色
不負責搬家。負責檢查 Muse 寫的貼文有沒有符合規範，並把結果簡短回報老師。
