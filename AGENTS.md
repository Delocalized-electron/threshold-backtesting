# AGENTS.md — Stock Backtesting Application

> **Purpose**: This document provides full project context for AI agents (or developers) making future changes. Read this before modifying any code.

---

## 1. Project Overview

**What it does**: A client-side stock backtesting web application that lets users upload historical OHLC stock data (CSV) and runs a dynamic reference-based trading strategy to simulate buy/sell decisions. It displays summary metrics, a full transaction history, open positions, and a Buy & Hold comparison.

**Key characteristics**:
- 100% client-side — no backend API calls; all processing happens in the browser.
- CSV data is expected in **NSE (India)** format with columns: `DATE`, `SERIES`, `OPEN`, `HIGH`, `LOW`, `PREV. CLOSE`, `LTP`, `CLOSE`, `VWAP`, `52W H`, `52W L`, `VOLUME`, `VALUE`, `NO. OF  TRADES`.
- Currency is Indian Rupees (₹). Numbers in the CSV may use Indian comma formatting (`1,150.00`).
- CSV rows arrive **newest-first** (descending date order); the engine reverses them to process chronologically.

---

## 2. Tech Stack

| Layer          | Technology                                       |
| -------------- | ------------------------------------------------ |
| Framework      | **React 19** (TypeScript)                        |
| Bundler        | **Vite 7** with `@vitejs/plugin-react`           |
| Styling        | Plain CSS in `src/styles/` (no Tailwind)         |
| CSV parsing    | **PapaParse** (`papaparse`)                      |
| Icons          | **Lucide React** (`lucide-react`)                |
| Deployment     | **Firebase Hosting** (project: `backtesting-4c1a6`) |
| Language       | TypeScript ~5.9, target ES2022                   |

### Important Notes
- Styles live in `src/styles/app.css`. Its first block holds the theme colours (Orchid).
- `src/styles/base.css`, `src/styles/fonts*`, `src/hooks/` and `src/components/Key.tsx`, `Layout.tsx`, `AdSpot.tsx` come from the WFO calculator project. Change them together. This tool overrides the colours in `app.css`.
- The page is rendered to full HTML during the build (`src/render.tsx`, called by `vite.config.ts`), then React takes over (`src/main.tsx`). Code that runs while rendering must not use `window` or `document`.
- `npm run build` does not deploy. `npm run deploy` does.
- Firebase config values live in `.env` with `REACT_APP_*` prefix (note: in Vite, use `import.meta.env.VITE_*` for runtime access — the `index.html` inline script uses `process.env` which won't work in Vite; this is a known issue but Firebase init in `index.html` is mostly a placeholder).

---

## 3. Project Structure

```
backtesting/
├── index.html, 404.html           # Head tags only; the page itself is rendered from src/
├── package.json                   # Dependencies and scripts
├── vite.config.ts                 # Vite + React, and rendering each page to HTML
├── tsconfig.json                  # Root TS config (references app + node)
├── tsconfig.app.json              # App TS config (strict, ES2022, react-jsx)
├── tsconfig.node.json             # Node TS config (for vite.config)
├── firebase.json                  # Firebase Hosting config (serves from dist/)
├── .firebaserc                    # Firebase project alias (backtesting-4c1a6)
├── .env                           # Firebase config env vars (gitignored)
├── eslint.config.js               # ESLint config
├── src/
│   ├── main.tsx                   # React entry — hydrates the built page
│   ├── App.tsx                    # Root component — state management, CSV upload, orchestration
│   ├── render.tsx                 # Renders a page to HTML during the build
│   ├── NotFound.tsx               # The 404 page
│   ├── styles/                    # app.css (this tool, theme, print), base.css, fonts
│   ├── hooks/                     # Button presses and drawings
│   ├── types/
│   │   └── index.ts               # All TypeScript interfaces (StockData, Position, Transaction, BacktestResults)
│   ├── utils/
│   │   └── backtestEngineV2.ts    # Core backtesting algorithm (THE most important file)
│   └── components/
│       ├── FileUpload.tsx         # Drag-and-drop CSV upload UI
│       ├── SummaryCards.tsx        # Dashboard cards (invested, profit, ROI, Buy & Hold comparison)
│       ├── TransactionHistory.tsx  # Full table of all BUY/SELL transactions
│       ├── OpenPositions.tsx       # Table of unsold positions with unrealized P/L
│       ├── DownloadPDF.tsx         # Print/Save-as-PDF button (uses window.print())
│       ├── Guide.tsx               # The guide and FAQ under the tool
│       └── Layout.tsx, Key.tsx, AdSpot.tsx  # Header and footer, buttons, hidden ad spots
└── dist/                          # Build output (deployed to Firebase)
```

---

## 4. Data Flow

```
User uploads CSV
       │
       ▼
App.tsx: processCSV()
       │  PapaParse converts CSV → StockData[]
       │  Validates required columns (OPEN, HIGH, LOW, CLOSE)
       ▼
backtestEngineV2.ts: runBacktest(data, threshold, baseCapital)
       │  Reverses data (newest-first → oldest-first)
       │  Runs trading simulation day-by-day
       │  Returns BacktestResults
       ▼
App.tsx: setResults(backtestResults)
       │
       ├──► SummaryCards         (metrics dashboard)
       ├──► TransactionHistory   (full BUY/SELL table)
       └──► OpenPositions        (unsold lots + unrealized P/L)
```

---

## 5. Trading Strategy — Reference-Based Engine V2

This is the core algorithm in `src/utils/backtestEngineV2.ts`. Understanding it is **critical** for any changes.

### 5.1 Core Concept
- Maintain a **reference price** = the price of the last action taken (buy or sell).
- **Buy trigger**: price falls X% below the reference.
- **Sell trigger**: each position sells at X% above its own buy price.
- After each action, the reference is updated — potentially cascading multiple actions per day.

### 5.2 Parameters
| Parameter         | Default  | Description                                                |
| ----------------- | -------- | ---------------------------------------------------------- |
| `LOT_SIZE`        | ₹100,000 | Fixed investment amount per trade (not shares, rupees)      |
| `BASE_THRESHOLD`  | 5%       | User-configurable (passed as `userThresholdPercent`)        |
| `MAX_POSITIONS`   | 5        | Maximum simultaneous open positions                        |

### 5.3 Dynamic Threshold Scaling
The buy threshold **increases** as positions accumulate to prevent over-investing:
- **0–2 positions**: `BASE_THRESHOLD` (e.g., 5%)
- **3 positions**: `2 × BASE_THRESHOLD` (e.g., 10%)
- **4+ positions**: `4 × BASE_THRESHOLD` (e.g., 20%)

Each position's sell target matches the threshold at which it was bought (e.g., bought at a 10% dip → sells at 10% profit).

### 5.4 Key Algorithm Rules

1. **Initial buy**: Always buy at OPEN price of the first day. This becomes the initial reference.
2. **Sell logic** (checked first each day):
   - Positions sorted by buy price (lowest first).
   - Each position sells at `buyPrice × (1 + threshold)`.
   - Positions bought *today* cannot be sold today (same-day sell prevention).
   - After each sell, reference updates to the sell price → re-check for more sells.
3. **Buy logic** (checked after sells):
   - Buy when `LOW ≤ reference × (1 - threshold)`.
   - **Gap-down handling**: If the target buy price > HIGH (gap down), buy at CLOSE instead.
   - No buying on the same day after selling (prevents buy-sell loops).
   - No duplicate positions at the same price level.
4. **Recovery mode** (no positions held):
   - If CLOSE rises more than `BASE_THRESHOLD` above the last sell price, enter recovery mode.
   - In recovery mode, reference tracks daily HIGHs upward to allow re-entry on the next dip.
5. **Falling stock adjustment**:
   - If CLOSE falls 20%+ below reference while holding positions, reset reference to CLOSE.
   - This allows new buys at lower levels instead of waiting for a recovery to the old reference.
6. **Continuous action loop**: Each day loops until no more actions are possible (max 20 iterations safety valve).

### 5.5 Sell History (DISABLED)
There is a commented-out block (~lines 386–450) for buy triggers based on sell history. This was deliberately disabled per user request to simplify logic and rely solely on the reference price.

### 5.6 Results Calculation
- **Total Profit** = realized profits only (sum of `profit` from SELL transactions). Unrealized gains are excluded per user request.
- **Annualized ROI** = `(totalProfit / yearsElapsed) × 100 / baseCapital`.
- **Buy & Hold comparison**: Simulates investing `baseCapital` at the first OPEN price and holding until the last CLOSE.

---

## 6. Component Details

### App.tsx (Root Component)
- **State**: `results`, `loading`, `error`, `fileName`, `threshold` (default 5), `baseCapital` (default ₹350,000).
- The user can adjust `threshold` and `baseCapital` before uploading a CSV.
- Shows: threshold input, base capital input, file upload area, loading spinner, error message, and results section (SummaryCards + TransactionHistory + OpenPositions + DownloadPDF).

### SummaryCards.tsx
- Displays: Total Invested, Total Profit/Loss (with TrendingUp/Down icons), Final Price, Variable ROI (annualized).
- **Buy & Hold section**: Base Investment, Profit/Loss, Profit %, Fixed ROI.
- **Additional stats**: Total Buys/Sells count, Realized Value, Current Holdings Value, Average ROI (average of Variable + Fixed).
- Formats currency with `toLocaleString('en-IN')`.

### TransactionHistory.tsx
- Table with columns: Date, Type (BUY/SELL with colored badges), Price, Shares, Amount, Bought At (for sells), Profit.
- **Higher-tier badges**: Shows "X% Dip" or "X% Profit" badges when the transaction's threshold exceeds the base threshold (e.g., 10% or 20% tier trades).

### OpenPositions.tsx
- Shows unsold lots with: Buy Date, Buy Price (with dip tier badge), Target Sell Price, Shares, Invested, Current Value, Unrealized P/L.
- Footer row with totals: Total Invested, Current Value, Unrealized P/L.
- Returns `null` if no open positions exist.

### FileUpload.tsx
- Simple drag-and-drop area using a hidden `<input type="file" accept=".csv">`.
- Uses Lucide's `Upload` icon.

### DownloadPDF.tsx
- Triggers `window.print()` for browser-native print/save-as-PDF.
- Has the `no-print` class to hide itself during printing.
- Print styles are defined in `src/styles/app.css` (`@media print` block).

---

## 7. Type Definitions (`src/types/index.ts`)

```typescript
StockData        // Raw CSV row — all fields are strings (parsed from CSV)
Position         // An open buy position: buyPrice, shares, date, buyDate, threshold
Transaction      // A BUY or SELL event: date, type, price, shares, amount, profit?, buyPrice?, buyDate?, threshold?
BacktestResults  // Final output: totals, transactions[], remainingPositions[], ROI, Buy & Hold metrics
```

Key notes:
- `StockData` fields are strings because PapaParse returns raw CSV values. The engine parses them with `parsePrice()` which strips commas.
- `Transaction.boughtAt` is an alias for `buyPrice` (legacy support) — used for SELL transactions.
- `Position.threshold` and `Transaction.threshold` track which tier (5%, 10%, 20%) the trade was executed at.

---

## 8. Scripts and Commands

| Command           | What it does                                         |
| ----------------- | ---------------------------------------------------- |
| `npm run dev`     | Start Vite dev server with HMR                       |
| `npm run build`   | TypeScript check → Vite build (does not deploy)      |
| `npm run deploy`  | Build, then deploy to Firebase Hosting               |
| `npm run lint`    | Run ESLint                                           |
| `npm run preview` | Preview the production build locally                 |

---

## 9. Deployment

- **Firebase Hosting** serves the `dist/` folder.
- SPA rewrites: all routes → `/index.html`.
- Project ID: `backtesting-4c1a6`.
- `npm run build` does not deploy. Use `npm run deploy`.
- The Firebase init script was removed; ignore older notes about it in this file.
- There is no SPA rewrite. Unknown URLs return `404.html`.

---

## 10. Known Issues and Gotchas

1. **Firebase init in `index.html`**: Uses `process.env.REACT_APP_*` which is a CRA convention. In Vite, env vars are accessed via `import.meta.env.VITE_*`. The inline Firebase init script likely doesn't resolve these variables correctly at runtime. This appears to be non-functional / placeholder code.

2. **Rupee sign in headings**: ₹ in the display font comes from `bricolage-grotesque-latin-ext.woff2`. Keep that file.

3. **Sell History buy triggers are disabled**: The code block at lines ~386–450 in `backtestEngineV2.ts` is commented out. It previously allowed buying based on previous sell prices. Re-enabling it would change the strategy behavior significantly.

4. **`noUnusedLocals` is strict**: TypeScript config enforces no unused locals — be careful when adding imports or variables.

5. **CSV format assumption**: The engine expects NSE-format CSVs sorted newest-to-oldest. Other formats or sort orders will produce incorrect results.

6. **Console logging**: The engine has extensive `console.log` output for debugging (diagnostic logging for first/last 10 days, all buy/sell actions, recovery mode, falling stock detection). These are intentional and should be preserved for debugging purposes.

---

## 11. Guidelines for Future Changes

### Adding a new strategy parameter:
1. Add state variable in `App.tsx`.
2. Add UI input control in the parameter grid.
3. Pass it to `runBacktest()` in `backtestEngineV2.ts`.
4. Update the `BacktestResults` type if the parameter affects output metrics.

### Adding a new display component:
1. Create component in `src/components/`.
2. Import and use in `App.tsx` inside the `{results && (...)}` block.
3. Style it in `src/styles/app.css`, reusing `.stat`, `.panel` and `.tag`.
4. Add the `no-print` class to elements that should not appear in PDF export.

### Modifying the trading strategy:
1. All strategy logic lives in `backtestEngineV2.ts`.
2. The continuous action loop (while loop) is the heart of the algorithm — be careful with changes that could cause infinite loops (there's a 20-iteration safety valve).
3. The sell-before-buy order matters — sells are always checked before buys each day.
4. Test with multiple CSV files of different market conditions (bullish, bearish, sideways).

### Adding charts or visualizations:
- No charting library is currently installed.
- Consider `recharts` (React-friendly) or `lightweight-charts` (TradingView) for stock data.
- Chart data can be derived from `results.transactions` or the raw sorted data.

---

## 12. CSV Data Sample (Expected Format)

```csv
DATE,SERIES,OPEN,HIGH,LOW,PREV. CLOSE,LTP,CLOSE,VWAP,52W H,52W L,VOLUME,VALUE,NO. OF  TRADES
29-May-2026,EQ,"1,150.00","1,165.00","1,140.00","1,148.50","1,158.00","1,155.00","1,152.75","1,250.00","950.00","5,23,456","60,42,35,210","45,231"
28-May-2026,EQ,...
```

- Dates are in `DD-Mon-YYYY` format.
- Prices use Indian number format with commas (e.g., `"1,150.00"`).
- Data is ordered **newest-first** (the engine reverses it).
