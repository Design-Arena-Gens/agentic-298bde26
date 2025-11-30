## Axiom Agentic Workspace

An autonomous research assistant inspired by Manus AI. The agent accepts a natural-language brief, performs multi-query web reconnaissance, captures downloadable source documents, synthesises insights, and delivers a polished executive report. The interface is optimised for web and ships with an Electron desktop shell for Windows 11.

---

### Features
- **Mission Control UI** – guide the agent with prompts, track execution, and monitor each orchestration stage.
- **Web intelligence sweep** – hybrid Tavily/Bing HTML crawler capable of opening links and ingesting documents (HTML, text, PDF).
- **Document vault** – view auto-generated summaries and download captured artefacts for offline analysis.
- **Professional reporting** – OpenAI-backed (with local fallback) report generation in Markdown, with one-click export.
- **Desktop packaging** – Electron launcher for running the workspace as a native Windows (or macOS) application.

---

### Requirements
- Node.js 18+
- npm 9+
- Optional API keys:
  - `OPENAI_API_KEY` (for high-quality reasoning & summarisation – falls back to heuristic summaries when missing)
  - `TAVILY_API_KEY` (improves search precision – falls back to Bing HTML scraping)

Copy `.env.example` to `.env.local` and populate any secrets:
```bash
cp .env.example .env.local
```

---

### Web Usage
```bash
npm install
npm run dev
```

Open http://localhost:3000 and submit a brief to start the agent. Run `npm run build && npm start` for a production build.

---

### Desktop (Windows/macOS)
The `desktop` folder contains an Electron wrapper pointed at the hosted or local application.

```bash
cd desktop
npm install
npm run package-win    # Produces an installer in desktop/dist on Windows
# or npm run package-mac on macOS
```

To develop against a local Next.js server:
```bash
# in the project root
npm run dev

# new terminal
cd desktop
npm run dev
```
Set `AGENTIC_APP_URL` to override the URL the desktop client loads (defaults to the production deployment).

---

### Project Scripts
- `npm run dev` – Next.js dev server
- `npm run lint` – ESLint
- `npm run build` – Production build
- `desktop/npm run package-win` – Windows installer via electron-builder

---

### Deployment

The repository is ready for Vercel. After building locally (`npm run build`), deploy with:
```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-298bde26
```
Once the deployment propagates, verify availability:
```bash
curl https://agentic-298bde26.vercel.app
```

---

### Security & Notes
- The agent honours timeouts to avoid blocking runs; long-running downloads may be skipped.
- When OpenAI credentials are not provided, heuristic summaries and reports are generated (simpler but fast/offline).
- PDF downloads are base64-encoded for direct export; additional file types can be added under `src/lib/agent.ts`.
