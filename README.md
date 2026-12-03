# Cloud Hospital — Sales Dashboard

A responsive React dashboard for viewing and managing synthetic sales transaction data for Cloud Hospital India.

The dashboard displays sales summaries and transaction records for November 2026. All monetary values are displayed in Indian Rupees (INR).

## 1. Technology Stack

- React
- JavaScript
- Vite
- CSS Modules
- Node.js
- npm
- ESLint

## 2. Prerequisites

- Node.js 20 or 22 recommended
- npm

## 3. Project Setup

Open a terminal in the `REACT_STARTER` directory.

Install dependencies:

```bash
npm install
```

## 4. Run the Application

The frontend and API server must run in separate terminals.

### Terminal 1 — API Server

```bash
npm run api
```

The local reference API runs at:

```text
http://127.0.0.1:4174
```

### Terminal 2 — React Development Server

```bash
npm run dev
```

Open the URL printed by Vite, usually:

```text
http://localhost:5173
```

Keep both terminals running while using the dashboard.

## 5. Implemented Features

### Dashboard Overview

- Cloud Hospital header and Admin label
- Sidebar navigation
- Sales overview for November 2026
- Four summary cards:
  - Gross paid
  - Total transactions
  - Paid transactions
  - Pending transactions

### Transaction Management

- Displays transaction ID, date, service, channel, amount and status
- Search transactions by ID or service
- Filter by status:
  - All
  - Paid
  - Pending
  - Refunded
- Filter by channel:
  - All
  - Online
  - Partner
  - Desk
- Sort by date:
  - Newest first
  - Oldest first
- Sort by amount:
  - High to low
  - Low to high
- Pagination with 10 records per page
- Pagination resets when search or filters change

### API Integration and UI States

- Fetches dashboard summary from `/api/summary`
- Fetches transaction records from `/api/transactions`
- Uses relative API paths through the Vite development proxy
- Supports loading, empty, error and retry UI states
- Uses request cancellation to avoid stale requests during component cleanup

### Responsive Design and Accessibility

- Responsive desktop, tablet and mobile layouts
- CSS Modules for component styling
- Accessible labels for search and filter controls
- Semantic table headings
- Loading and result announcements
- Keyboard-accessible form controls and buttons

## 6. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/summary` | Returns dashboard summary |
| GET | `/api/transactions` | Returns transaction records |

### Summary Response Fields

- `gross_paid_inr`
- `transaction_count`
- `paid_count`
- `pending_count`

### Transaction Fields

- `id`
- `date`
- `service`
- `channel`
- `amount_inr`
- `status`

All transaction records are synthetic commercial data. No patient or clinical information is used.

## 7. Dependencies

The project uses:

- `react` and `react-dom` for the frontend
- `vite` for development and production builds
- `prop-types` for component prop validation
- ESLint and the configured lint rules for code quality

Install project dependencies with:

```bash
npm install
```

## 8. Quality Checks

### ESLint

Run:

```bash
npm run lint
```

**Recorded result:** Passed with no ESLint errors or warnings.

### Production Build

Run:

```bash
npm run build
```

**Recorded result:** Successful Vite production build.

The generated production files are placed in the `dist` directory.

### Production Preview

Keep the API server running, then run:

```bash
npm run preview
```

Open the preview URL printed by Vite.

## 9. Manual Testing Results

The following dashboard functionality was manually tested:

| Test | Result |
|---|---|
| Dashboard summary display | Passed |
| Transaction data display | Passed |
| Search by transaction ID | Passed |
| Search by service | Passed |
| Status filtering | Passed |
| Channel filtering | Passed |
| Date sorting | Passed |
| Amount sorting | Passed |
| Pagination | Passed |
| Dashboard navigation | Passed |

### Additional API Scenario Testing

The reference API provides normal, slow, empty and error scenarios. These can be used to verify loading, empty and error handling.

Check `api/server.mjs` for the exact scenario query parameter or activation method before running these additional tests. Do not assume a scenario URL that is not supported by the server.

## 10. Production Build and Hosting

To generate the production build:

```bash
npm run build
```

To preview it locally:

```bash
npm run preview
```

No external hosting is required for this project submission.

---

**Project:** Cloud Hospital Sales Dashboard  
**Reporting Period:** November 2026  
**Currency:** INR  
**Frontend:** React + Vite