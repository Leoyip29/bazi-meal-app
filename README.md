# 食序｜本地 AI 八字餐食推薦

Next.js、Tailwind CSS、`lunar-javascript` 與 Ollama 組成的八字餐食建議工具。

## 核心架構

1. 瀏覽器把出生資料送到 `POST /api/analyze`。
2. Next.js API Route 使用 `lunar-javascript` 確定性計算四柱、日主及表層五行。
3. 伺服器把已確認命盤事實交給本地 Ollama 模型；模型不負責重算四柱。
4. Ollama 按 JSON Schema 返回三款可一起成餐的建議。
5. Ollama 未啟動時，API 自動使用本地規則，介面仍可運作。

八字與餐食內容屬文化及生活靈感，不構成醫療、營養或其他專業意見。

## 最快啟動：Docker Compose

需要 Docker Desktop 或相容的 Docker／Compose 環境。

```bash
docker compose up --build
```

Compose 會啟動：

- Next.js：`http://localhost:3000`
- Ollama：`http://localhost:11434`
- 預設模型：`qwen3:4b`（首次啟動需要下載約 2.5 GB）

模型保存在 `ollama-data` volume，重新啟動時不需重複下載。

## 不用 Docker 的本機啟動

先安裝及啟動 Ollama：

```bash
ollama pull qwen3:4b
ollama serve
```

另一個終端執行：

```bash
npm ci
cp .env.example .env.local
npm run dev
```

預設環境設定：

```env
LLM_PROVIDER=ollama
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen3:4b
```

## AI 如何被觸發

前端 `app/page.tsx`：

```ts
await fetch("/api/analyze", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload),
});
```

API Route 先執行：

```ts
const facts = calculateBazi(input);
```

然後 `lib/ollama.ts` 呼叫本地模型：

```ts
await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
  method: "POST",
  body: JSON.stringify({
    model: OLLAMA_MODEL,
    stream: false,
    format: adviceJsonSchema,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: JSON.stringify({ confirmedBaziFacts: facts }) },
    ],
  }),
});
```

## 可選 OpenAI 模式

如要改用 OpenAI，在 `.env.local` 或部署平台設定：

```env
LLM_PROVIDER=openai
OPENAI_API_KEY=your_api_key
OPENAI_MODEL=gpt-5.6
```

API key 只可放在伺服器環境變數，不要加上 `NEXT_PUBLIC_`，也不要提交到 Git。

## GitHub 與部署

GitHub Pages 只提供靜態網站，不能執行此專案的 Next.js API Route 或 Ollama。此 repository 包含：

- `.github/workflows/ci.yml`：每次 push／PR 執行 lint 與 production build。
- `.github/workflows/container.yml`：push 到 `main` 後建立容器並發佈到 GitHub Container Registry。
- `Dockerfile`：Next.js standalone production image。
- `docker-compose.yml`：在任何有 Docker 的主機一鍵啟動 App + Ollama。

發佈後可在有 Docker 的 Linux／macOS 主機執行：

```bash
git clone https://github.com/OWNER/bazi-meal-app.git
cd bazi-meal-app
docker compose up -d --build
```

也可以從 GHCR 拉取 App image，但 Ollama 仍須在實際運行的主機上提供模型服務。

### 免費 Cloudflare Workers 版本

線上版本：<https://bazi-meal-app.leoyip29-bazi.workers.dev>

Cloudflare 部署使用 Workers AI 的開源模型，而非容器內 Ollama。四柱仍由
`lunar-javascript` 確定性計算，AI 只負責解讀及餐單文案；安全檢查與本地規則
fallback 保持不變。

```bash
npm run cf-typegen
npm run deploy
```

設定已包括 `AI` binding、`LLM_PROVIDER=cloudflare`，以及支援 JSON Mode 的模型。

## 計算限制

目前排盤口徑為 UTC+8 民用時間及晚子時流派二。正式專業版應加入經緯度、真太陽時口徑及完整旺衰／喜用神分析；AI 不應自行補算命盤事實。
