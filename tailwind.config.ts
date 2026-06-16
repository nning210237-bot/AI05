# TeachFlow AI Clinical Builder v3.0

這是一個可直接部署到 Vercel 的 Next.js 專案，依照 Teacher Builder 網頁模式建立，並改成通用的臨床評核教案產生器。

## 支援模式

- OSCE
- CbD
- Mini-CEX
- DOPS
- EPA
- ad-hoc EPA

## 主要功能

- 左側 Sidebar 與 Teacher Builder 操作模式
- 表單式建立教案
- 一鍵產生完整臨床評核教案
- 產生 Master Prompt
- Evaluation Checklist 每項含 Criteria、2/1/0 分、範例句與 AI 判分規則
- 可複製教案
- 可下載 Markdown / JSON / Prompt
- 無 OpenAI Key 也可使用 fallback 範例內容
- 有 OpenAI Key 時會呼叫 `/api/generate` 產生 AI 教案

## 本地執行

```bash
npm install
npm run dev
```

開啟：

```bash
http://localhost:3000/teacher/builder
```

## 部署 Vercel

1. 解壓縮此專案。
2. 將資料夾內所有檔案推到 GitHub repository 根目錄。
3. 在 Vercel Import GitHub repository。
4. Framework 選 Next.js。
5. Build Command 使用預設：`npm run build`。
6. Output Directory 留空。

## OpenAI API Key

若要使用 AI 生成，請在 Vercel Environment Variables 加入：

```bash
OPENAI_API_KEY=你的Key
```

沒有 Key 也可部署，系統會使用內建 fallback 產生示範教案。

## 重要提醒

請確認 GitHub 根目錄的 `package.json` 是 JSON 檔，第一行必須是：

```json
{
```

不能是：

```ts
import ...
```

若 Vercel 出現 `Unexpected token 'i', import is not valid JSON`，代表你的 GitHub 根目錄 `package.json` 被其他程式檔覆蓋，請重新上傳本專案根目錄內容。
