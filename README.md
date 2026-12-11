<div align="center">

# OpenTerminal

**A Terminal‑style workspace for the rest of us — built entirely on free, public market data.**

Dark. Dense. Keyboard‑driven. Zero paid API keys, zero subscriptions.

[![Stack](https://img.shields.io/badge/stack-Bun%20%2B%20Nitro%20%2B%20React-orange)](#tech-stack)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](#license)
[![No API Key Required](https://img.shields.io/badge/data-no%20API%20key%20required-brightgreen)](#data-sources)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-ff69b4.svg)](#contributing)

[![Fork of ErTasselli/OpenTerminal](https://img.shields.io/badge/fork-ErTasselli%2FOpenTerminal-blue)](https://github.com/ErTasselli/OpenTerminal)

<br/>

<img src="docs/screenshots/dashboard.png" alt="OpenTerminal dashboard — live chart, quote panel, watchlist, news and macro indexes" width="100%" />

<sub>⭐ If this fork is useful to you, consider starring this repository.</sub>

</div>

<br/>

> **Hard fork notice**
>
> This repository is a hard fork of [ErTasselli/OpenTerminal](https://github.com/ErTasselli/OpenTerminal).
> It is independently maintained and developed. Features, APIs, behavior and deployment targets may
> diverge from upstream over time. This fork is not affiliated with or endorsed by the upstream maintainers.

## 🔀 Fork differences

This fork keeps the terminal's widgets and public-data behavior, but rebuilds the application around a
single **Bun + Nitro** process and a **clean onion architecture**. The first row is the core migration;
the rest are its consequences.

| Area | Upstream ErTasselli/OpenTerminal | This fork |
|---|---|---|
| **Core migration (speed + architecture)** | Next.js 15 + Express on Node.js | **Bun + Nitro + Vite** — one app on one port, Bun runtime, faster dev and build loop |
| **Architecture** | Route/provider-centric server | **Clean onion**: domain → application → infrastructure/http → Nitro routes; one composition root; dependency rule enforced by a test |
| **Dev workflow** | Two processes: web `:3000` + API `:4000` | One `bun run dev` on `:3000` (Vite + Nitro) |
| **Client** | Next.js App Router + React 19 | Vite SPA + React 19 |
| **API layer** | Express routers | Nitro file-based routes + H3 handlers |
| **Persistence** | `better-sqlite3` | `bun:sqlite` (WAL mode) behind a `PortfolioRepository` port |
| **Security model** | Web proxy + shared API key file | Same-origin app; no proxy or browser-held secret; per-IP rate limits; AI key stays server-side |
| **Tests** | Vitest | `bun test` |
| **Docker** | Separate web/API images | One multi-stage Bun image + Compose with a SQLite volume |
| **Deployment** | Next.js frontend + separate Express API | Single Bun/Nitro service, local/Docker-first |
| **Data providers** | Nasdaq, Yahoo, Stooq, TradingView, FRED, ECB, CoinGecko, Binance, RSS, FINRA, SEC EDGAR | Preserved, moved behind application resolver ports |
| **Feature set** | Baseline terminal widgets | Same widgets today; future features may differ |
| **AI assistant** | Optional Anthropic | Same optional assistant via an `AiChat` port |

<br/>

## Why OpenTerminal?

Real trading terminals cost **$2,000+ a month**. Most retail dashboards either lock the good stuff behind a paywall or run on a single flaky data source that breaks the moment you actually need it.

OpenTerminal takes a different approach: it stitches together several **free, publicly documented (or reverse‑engineered but widely used) market data endpoints** — the same ones that power major finance sites' own front ends — into one fast, keyboard‑first, widget‑based dashboard that runs entirely on your machine. Every data endpoint has an automatic fallback chain, so a single provider hiccup never takes the whole app down.

No signup. No credit card. No rate‑limited demo tier. Clone it, `bun install`, and you have a live terminal in under a minute.

<br/>

## ✨ Features

- 🖥️ **Widget-based workspace** — drag, resize, add, and remove panels (`react-grid-layout`); your layout is saved locally and restored on reload
- ⌘K **global command palette** — instantly search stocks, ETFs, and crypto and jump straight to them
- 📈 **Professional charting** (via [`lightweight-charts`](https://github.com/tradingview/lightweight-charts)) — candlesticks, bars, line, area, volume, 8 timeframes (1D → MAX), and SMA / EMA / VWAP / Bollinger Bands / RSI / MACD indicators, each with a live hover legend showing OHLC, volume, and every active indicator's value under your cursor
- 💹 **Quote panel** — last / bid / ask / OHLC, volume, market cap, P/E, EPS, dividend yield, 52‑week range, beta, shares outstanding
- 📰 **News feed** — aggregated and de‑duplicated from multiple RSS sources, per‑symbol or global
- 🔎 **Full‑market screener** — filter by sector, market cap, % change, and volume across the entire US equity market, sortable on every column
- 🗺️ **Live sector heatmap** — treemap sized by market cap, colored by daily % change, refreshing every few seconds
- ⛓️ **Options chain** — calls and puts side‑by‑side with strike, bid/ask, volume, open interest, and ITM highlighting
- 🪙 **Crypto board** — top assets with 7‑day sparklines, BTC/ETH dominance, and full OHLCV charting for any listed coin
- 🏦 **Macro dashboard** — live US Treasury yield curve, VIX, and major index/commodity proxies
- 💼 **Portfolio tracker** — log buy/sell transactions, track average cost, realized & unrealized P&L (persisted in SQLite)
- 📅 **Calendar** — economic events (Fed, ECB, CPI, NFP and more) with consensus forecast, previous reading and, for the major US/EU releases, the actual outcome; plus a per‑watchlist earnings calendar with click‑through history showing forecast vs. actual EPS for the last several quarters and the stock's next‑day price move
- 🤖 **AI assistant** (optional) — ask questions about the symbol you're looking at, powered by Claude, fully context‑aware of the terminal's current data
- ⚡ **Near real‑time updates** — quotes and indexes refresh every second with a subtle flash on change, so you always know what just moved
- ⌨️ **Keyboard shortcuts** everywhere — `⌘K` to search, `⌥1`–`⌥9` to add any widget

<br/>

## 📸 A closer look

### Charting

Candlesticks, bars, line, or area — 8 timeframes, six technical indicators, and a live legend under your cursor showing OHLC, volume, and every active indicator's value for the candle you're pointing at.

<img src="docs/screenshots/chart.png" alt="Candlestick chart with SMA/RSI/MACD indicators and hover legend" width="100%" />

<br/>

### Live sector heatmap

The whole US equity market as a treemap — sized by market cap, colored by daily % change, refreshing every few seconds so nothing you're watching ever goes stale.

<img src="docs/screenshots/heatmap.png" alt="Live sector heatmap of the US equity market" width="100%" />

<br/>

### Crypto

Top assets with 7‑day sparklines and BTC/ETH dominance — click through to full OHLCV candlestick charting for any listed coin, same charting engine as stocks.

<img src="docs/screenshots/crypto.png" alt="Crypto board with sparklines and dominance" width="100%" />

<br/>

### News

Headlines aggregated and de‑duplicated across multiple sources, filterable per‑symbol or global, so you're never digging through five tabs to catch up.

<img src="docs/screenshots/news.png" alt="Per-symbol and global news feed, aggregated and de-duplicated" width="100%" />

<br/>

## 🗂️ Data sources

No paid API, no keys, and no single point of failure — every endpoint has a fallback chain, and results are cached with a stale‑while‑revalidate strategy so a temporary outage never blanks out the UI.

| Data | Primary source | Fallback |
|---|---|---|
| Quotes (stocks/ETFs) | Nasdaq public quote API | Yahoo Finance → Stooq |
| Fundamentals (P/E, EPS, beta, div yield) | TradingView scanner API | — |
| Historical candles | Nasdaq chart API | Yahoo Finance → Stooq |
| Symbol search | TradingView symbol search | Yahoo Finance |
| Full‑market screener / heatmap | TradingView scanner API (live, whole US market) | — |
| Options chain | Nasdaq option‑chain API | Yahoo Finance |
| News | Yahoo Finance RSS | Google News RSS |
| Crypto quotes & board | CoinGecko | Binance public API |
| Crypto candles | Binance public API (klines) | — |
| Macro (Treasury yields, VIX) | FRED (Federal Reserve) | — |
| Economic calendar (schedule, forecast, previous) | Forex Factory public feed | — |
| Economic calendar (actual — Fed / ECB / CPI / NFP only) | FRED (Federal Reserve) | — |
| Earnings calendar (next/last date, EPS estimate) | TradingView scanner API | — |
| Earnings history (forecast vs. actual, surprise %) | Nasdaq earnings‑surprise API | — |

> ⚠️ These are public endpoints, not officially licensed data feeds — treat prices as delayed/indicative, not execution‑grade. See [`server/infrastructure/providers/`](server/infrastructure/providers) — each provider is a small, isolated module, so swapping or adding a data source is a 30‑minute job.

<br/>

## 🚀 Quick start

```bash
git clone https://github.com/ErTasselli/openterminal.git
cd openterminal
bun install
bun run dev
```

- Web UI → **http://localhost:3000**
- API health → **http://localhost:3000/api/status**

That's it — no `.env` file required to get a fully working terminal. The UI and API are served by one Bun + Nitro process.

### Optional: AI assistant

```bash
export ANTHROPIC_API_KEY=sk-ant-...
bun run dev
```

Without a key, everything else still works — the AI widget just shows a friendly "unavailable" message instead of failing.

Two optional knobs for the assistant, both standard for the Anthropic SDK:

- `ANTHROPIC_BASE_URL` — point the assistant at an Anthropic-compatible endpoint (a self-hosted gateway, an EU-hosted relay, etc.) instead of api.anthropic.com.
- `ANTHROPIC_MODEL` — override the model sent in requests (default: `claude-opus-4-8`). Required when the endpoint behind `ANTHROPIC_BASE_URL` serves models under different ids.

### Security defaults

- The UI and API are one process. On localhost, run `bun run dev`; it binds to `http://localhost:3000`. The Docker Compose file publishes that port on `127.0.0.1` only, so nothing else on your network can reach it out of the box.
- The UI and API share one origin, so there is no separate proxy or browser-held secret.
- API routes are rate-limited per caller: market data 600 req/min, portfolio 240 req/min, AI 10 req/min. The AI key stays server-side; without `ANTHROPIC_API_KEY` the AI widget reports that the assistant is unavailable.
- Portfolio data lives in `data/terminal.db` (WAL mode). In Docker it lives in the `terminal-data` volume. Treat that file as private.
- To expose the terminal beyond your own machine, change the host side of the Compose port mapping and put an authenticated TLS reverse proxy in front of it. Set `TRUST_PROXY=1` **only** when that proxy overwrites `X-Forwarded-For` itself — otherwise a caller can forge the header to dodge the rate limit.
- `SEC_EDGAR_CONTACT` should be set to your own email if you expect to hit SEC EDGAR from a shared deployment; the SEC uses it to contact the operator if traffic misbehaves.

<br/>

## 🐳 Docker

```bash
docker compose up --build
```

One container serves both the UI and the API on **http://localhost:3000**. Portfolio data persists in the `terminal-data` volume (SQLite, WAL mode). Ports are published on `127.0.0.1` only by default; see [Security defaults](#security-defaults) to expose it deliberately.

The image is a two-stage Bun build: `bun run build` produces `.output/`, and the runtime image runs `.output/server/index.mjs` with Bun. No Node.js runtime is required.

<br/>

## 🧱 Tech stack

| Layer | Stack |
|---|---|
| Frontend | React 19 · TypeScript · Tailwind CSS 4 · Zustand · TanStack Query · Vite |
| Charts | `lightweight-charts` (candles/indicators) · D3 (heatmap treemap) · Recharts (yield curve) |
| Backend | Bun · Nitro · TypeScript |
| Database | SQLite via `bun:sqlite` (WAL mode) |
| AI | Anthropic Claude (optional) |

<br/>

## 🧅 Architecture

The server is a clean/onion codebase. Dependencies only point inward:

```
routes/http → application → domain
infrastructure → application → domain
```

- **`server/domain/`** — entities and pure business rules (`Quote`, `Candle`, `Portfolio`, position math, screener filtering, recap narrative). No Nitro, no SQLite, no `fetch`.
- **`server/application/`** — use cases (`GetQuotes`, `GetHistory`, `GetRecap`, portfolio flows) and the ports they need (`Cache`, `ProviderHealth`, `AiChat`, market resolvers, `PortfolioRepository`).
- **`server/infrastructure/`** — adapters: public market-data providers, the in-memory TTL/stale cache, Bun SQLite persistence, and the Anthropic client.
- **`server/http/`** — presentation helpers: rate limiting, validation, HTTP error mapping.
- **`server/routes/api/`** — thin Nitro route handlers. They parse input and call a use case; no business logic lives here.
- **`server/composition-root.ts`** — the only place that constructs concrete adapters and wires them into use cases.

`server/architecture.test.ts` enforces the dependency rule (domain/application may not import infrastructure or frameworks). The UI is a client-only Vite SPA; there is no server-rendering layer or separate API proxy.

## 📁 Project structure

```
├── server/
│   ├── domain/              # entities + pure business rules
│   ├── application/         # use cases + ports
│   ├── infrastructure/      # providers, cache, SQLite, Anthropic
│   ├── http/                # rate limit, validation, error mapping
│   ├── routes/api/          # Nitro route handlers (thin)
│   └── composition-root.ts  # dependency wiring
├── web/                     # React 19 + Vite SPA
│   ├── components/          # TopBar, Sidebar, Workspace, CommandPalette
│   ├── components/widgets/  # Chart, Quote, Watchlist, News, Screener, Heatmap, Crypto, Options, Macro, Portfolio, Calendar, AI
│   ├── lib/                 # API client, technical indicators
│   └── store/               # Zustand store (workspace layout, persisted)
├── index.html               # Vite entry + Nitro renderer template
├── nitro.config.ts
├── vite.config.ts
└── Dockerfile               # Bun build + Bun runtime
```

Run tests with `bun test` (Bun's test runner, no network calls). CI runs on pushes to `main` and on pull requests — see [`.github/workflows/ci.yml`](.github/workflows/ci.yml).

<br/>

## 🗺️ Roadmap

- [ ] Chart drawing tools & multi‑asset comparison overlay
- [ ] Black‑Scholes Greeks on the options chain
- [ ] Price alerts with desktop notifications
- [ ] Pluggable persistence adapter (PostgreSQL / libSQL) behind `PortfolioRepository`

Have an idea? [Open an issue](../../issues) — contributions are very welcome.

<br/>

## 🤝 Contributing

Pull requests are welcome, especially:
- New or more resilient data providers (`server/infrastructure/providers/`)
- New use cases (`server/application/`) and widgets (`web/components/widgets/`)
- Bug fixes and UI polish

Please open an issue first for anything non‑trivial so we can align on approach before you invest the time.

<br/>

## Known limitations

- `fast-xml-parser` still carries an XMLBuilder advisory. It doesn't apply here — only `XMLParser` is used, never `XMLBuilder` — but keep the dependency patched.
- SQLite is a single-process store, appropriate for localhost and the bundled Docker setup. Scaling to multiple app instances would need the `PortfolioRepository` adapter swapped for a network database.
- This project doesn't handle HTTPS itself. If you expose it behind a reverse proxy, terminate TLS there and set `TRUST_PROXY=1` only when that proxy overwrites `X-Forwarded-For`.

<br/>

## ⚖️ Disclaimer

For personal and educational use only. Market data comes from public endpoints and may be delayed, incomplete, or occasionally wrong — **do not use this for real investment decisions**.

This project is not affiliated with, endorsed by, or sponsored by any of the data providers it connects to. It does not host or redistribute data to third parties — it's source code you run yourself, fetching data directly from the provider. Respect the terms of service of the underlying data providers; most free sources are licensed for personal/research use only and prohibit commercial redistribution.

## License

[MIT](LICENSE)

<br/>

<div align="center">

**star the repo** ⭐ — it's the best way to support the project.

</div>
