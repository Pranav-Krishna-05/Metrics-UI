# Metrics Dashboard

A React dashboard that compares product metrics between two user-selected weekly date ranges. Data is fetched from a backend service.

## Prerequisites

- Node.js (version 16 or higher)
- A backend service running at `http://localhost:8080` (configurable in `vite.config.ts`)

## Backend API Contract

The frontend calls:

```
GET /api/metrics?from=YYYY-MM-DD&to=YYYY-MM-DD
```

The backend must return a JSON object where **keys are product names** and **values are numeric metrics**:

```json
{
  "Product A": 1200,
  "Product B": 850,
  "Product C": 3400
}
```

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the development server:

   ```bash
   npm run dev
   ```

3. Open `http://localhost:5173` in your browser.

## Usage

1. Enter a **From** and **To** date for Week 1 (baseline).
2. Enter a **From** and **To** date for Week 2 (comparison).
3. Click **Compare**.
4. The dashboard displays:
   - **Summary cards** with totals and overall difference/percentage change.
   - **Bar chart** comparing each product across both weeks.
   - **Detailed table** with per-product values, difference, % change, and trend arrows.

## Proxy Configuration

During development, `/api` requests are proxied to `http://localhost:8080`. Update the `target` in `vite.config.ts` to point to your actual backend.
