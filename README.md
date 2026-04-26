# PGTL Frontend — Next.js Dashboard

Transaction Ledger Reconciliation and Fraud Detection dashboard built with **Next.js 16**, **React 19**, and **Tailwind CSS 4**.

---

## Prerequisites

| Requirement | Version |
|---|---|
| Node.js | 20 or higher |
| npm | 9 or higher |
| Backend API | Running on port 3001 |

---

## Running Locally

### 1. Configure environment variables

Create a `.env.local` file in the `frontend/` directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

> If the backend is running on a different port, update this value accordingly.

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

The app will be available at **http://localhost:3000**.

---

## Available Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Start the development server with hot reload |
| `npm run build` | Compile and optimise for production |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint across the project |

---

## Features

### Test 1 — Reconciliation Dashboard (`/reconcile`)

- Upload two CSV files (System A and System B) via drag-and-drop or file picker.
- Live CSV preview (first 5 rows) rendered in-browser using a Web Worker so the main thread is never blocked.
- Click **Run Reconciliation** to POST both files to `/reconcile` and receive a structured discrepancy report.
- Summary cards display counts for: missing in A, missing in B, amount mismatches, and status mismatches.
- Paginated results table for each discrepancy category.

**Expected CSV format:**

```csv
transaction_id,timestamp,amount,currency,status
TXN-001,2024-01-15T10:30:00Z,1500.00,USD,SUCCESS
```

### Test 2 — Fraud Detection Dashboard (`/fraud`)

- Upload a JSON transaction file via drag-and-drop or file picker.
- Click **Detect Fraud** to POST the file to `/fraud-check/upload`.
- After processing, four summary cards are shown: Total Transactions, Total Flagged, Clean Transactions, and Flagged Rate %.
- Three fraud-type breakdown cards display counts for FREQUENCY, DAILY_LIMIT, and LOCATION_VELOCITY alerts.
- A separate Query section lets you filter persisted flagged transactions by User ID with pagination.

**Expected JSON format:**

```json
[
  {
    "transactionId": "TXN-001",
    "userId": "USER-001",
    "amount": 15000,
    "timestamp": "2024-06-15T10:00:00Z",
    "merchant": "Amazon",
    "location": "New York"
  }
]
```

---

## Architecture

```
app/
├── page.tsx                  # Home — links to both dashboards
├── reconcile/
│   └── page.tsx              # Renders <ReconcileDashboard />
└── fraud/
    └── page.tsx              # Renders <FraudDashboard />

components/
├── reconcile/
│   ├── ReconcileDashboard.tsx  # Orchestrates file state, worker, API calls
│   ├── FileDropZone.tsx        # Drag-and-drop / click file picker
│   ├── CsvPreview.tsx          # Renders first-5-rows preview table
│   └── ReconciliationResults.tsx # Discrepancy tabs and pagination
└── fraud/
    ├── FraudDashboard.tsx      # Orchestrates upload, summary, query
    ├── JsonUpload.tsx          # JSON file drop zone
    └── FraudResultsTable.tsx   # Paginated flagged transactions table

lib/
├── api.ts                    # Axios wrappers for all backend endpoints
└── utils.ts                  # Shared utility helpers (cn, etc.)

public/
└── workers/
    └── csv-preview.js        # Web Worker — parses CSV preview off main thread
```

**Data flow:**

```
User interaction
  → Component state (useState / useRef)
    → lib/api.ts (Axios → backend)
      → Backend response
        → Component re-render (results / summary cards)
```

---

## Key Implementation Details

### CSV Preview Web Worker

`public/workers/csv-preview.js` runs CSV parsing off the main thread. The worker receives the raw `File` object, reads the first 5 rows, and posts the result back. The `onmessage` handler is reassigned on every file selection so the closure always captures the current file slot (`a` or `b`) — avoiding a stale-closure bug where both previews would write to the same slot.

### API Client (`lib/api.ts`)

All backend calls go through Axios with the base URL read from `NEXT_PUBLIC_API_URL`. File uploads use `multipart/form-data` via the browser's native `FormData`. Pagination parameters (`page`, `limit`) are forwarded as query strings.

---

## Improvements Given More Time

### Performance

- **Virtualised result tables** — use `@tanstack/react-virtual` alongside the already-installed `@tanstack/react-table` to render only visible rows. Currently all rows returned by a page are mounted in the DOM; with 50 rows/page this is fine, but raising `limit` without virtualisation causes jank.
- **Optimistic UI / polling for large files** — for files that take 30+ seconds to process, replace the blocking `await` with an immediate job-ID response and poll or subscribe via WebSocket. Currently the browser holds an open HTTP connection for the full processing duration.
- **SWR or React Query for the fraud query panel** — the Query Flagged Transactions section re-fetches on every button click. Wrapping with `@tanstack/react-query` (already installed) would give automatic deduplication, background refetch, and stale-while-revalidate caching.
- **Worker pool for CSV preview** — create one persistent worker per file slot instead of a single shared worker so A and B can be parsed concurrently rather than sequentially.

### Correctness & UX

- **File validation before upload** — validate CSV headers client-side in the Web Worker before the file reaches the backend. Surface a helpful error (e.g. "Missing required column: amount") immediately rather than after a round-trip.
- **Progress indicator for large uploads** — use Axios `onUploadProgress` to show a progress bar during the multipart POST. For 100k-row files the upload itself can take several seconds on a local network.
- **Retained results across page navigations** — all state is local to the dashboard components and lost on navigation. Persisting results to `sessionStorage` (or lifting into React context) would let users navigate to the home page and back without re-uploading.
- **Accessible data tables** — add `aria-sort`, `aria-label`, and keyboard-navigable pagination controls so the result tables meet WCAG 2.1 AA.

### Production Readiness

- **Authentication** — add a login gate (JWT or session cookie) matching whatever auth the backend exposes. Currently any visitor can POST files to the API.
- **Error boundary** — wrap each dashboard in a React Error Boundary so an unexpected runtime error in one feature doesn't blank the entire page.
- **End-to-end tests** — add Playwright tests covering the happy path for each dashboard: upload a known file, assert the summary cards show expected values, paginate the results table.
- **Environment-specific API URLs** — define `NEXT_PUBLIC_API_URL` per environment (`.env.development`, `.env.production`) so staging and production point to their respective backends without manual edits.
- **Docker / docker-compose** — bundle the frontend into a multi-stage Docker image and add it to a `docker-compose.yml` alongside the backend and PostgreSQL so the whole stack can be started with a single command.
