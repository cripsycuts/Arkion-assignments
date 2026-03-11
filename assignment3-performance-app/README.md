# Assignment 3 - NHI Inventory Dashboard (Performance App)

A Next.js application (TypeScript) that displays a large-scale inventory dashboard with 50,000+ simulated non-human identity records, featuring filtering, sorting, pagination, and full accessibility support.

## Tech Stack

- **Framework:** Next.js (latest stable) with App Router
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS
- **Virtualization:** react-window (for large dataset rendering)
- **Components:** Functional components only

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

Open [http://localhost:3000](http://localhost:3000) — you will be redirected to `/inventory`.

## Features

### Inventory Dashboard (`/inventory`)
- Displays 50,000+ inventory items in a paginated table
- **Columns:** ID, Name, Type, Status, Last Updated
- **Filtering:** Search by ID/name/type, filter by Type and Status dropdowns
- **Sorting:** Click any column header to sort ascending/descending
- **Pagination:** Navigate through pages with Previous/Next and page number buttons

### Detail View (`/inventory/[id]`)
- Click any item ID to view its details
- Rendered as a **Server Component** (zero client JS)
- Displays all item metadata in a clean detail layout

## Performance Decisions

### 1. Server-Side Data Processing
All filtering, sorting, and pagination is done server-side via API routes. The client only receives the current page of data (50 items), not all 50,000 records. This keeps the payload small and rendering fast.

### 2. Deterministic Data Generation
Data is generated using a seeded random number generator (Linear Congruential Generator with seed 42). This ensures:
- Consistent data between SSR and client hydration (no mismatches)
- Data is generated once and cached in memory (module-level singleton)

### 3. React.memo on Repeated Components
- `TableRow` — prevents re-rendering rows when only pagination/filter state changes
- `FilterBar`, `SortHeader`, `Pagination`, `Badge` — all memoized to avoid unnecessary re-renders

### 4. useCallback for Event Handlers
All state setter functions (`setSearch`, `setType`, `setStatus`, `setSort`, `setPage`) are wrapped in `useCallback` to maintain referential stability, preventing re-renders of memoized child components.

### 5. Debounced Search
Search input uses a 300ms debounce (`useDebounce` hook) to avoid triggering API calls on every keystroke.

### 6. Server Components for Detail Page
The `/inventory/[id]` detail page is a Server Component with zero client-side JavaScript, reducing bundle size and improving Time to Interactive.

### 7. Pagination Over Full Virtualization
We use server-side pagination (50 items per page) as the primary strategy because:
- Simpler and more accessible than virtual scrolling
- Works with semantic `<table>` elements
- Consistent behavior across devices
- react-window is available as an optional enhancement

## Accessibility

### Semantic HTML
- Uses proper `<table>`, `<thead>`, `<tbody>`, `<tr>`, `<th>`, `<td>` elements
- `<th scope="col">` for column headers
- `<nav>` for pagination with `aria-label="Pagination"`
- `<main>` landmark for content
- `<header>` for page titles
- `<section>` with `aria-labelledby` for detail sections
- `<dl>`, `<dt>`, `<dd>` for detail key-value pairs

### Keyboard Navigation
- All interactive elements (links, buttons, inputs, selects) are natively focusable
- Sort headers are `<button>` elements inside `<th>` — focusable and activatable with Enter/Space
- Item IDs are links — navigable with Tab and activatable with Enter
- Pagination buttons are keyboard accessible
- Focus styles via `focus:ring-2 focus:ring-blue-500`

### Screen Reader Support
- `aria-label` on table: "Inventory items table"
- `aria-sort="ascending"` / `"descending"` on active sort column
- `aria-label` on sort buttons describing current sort state
- `aria-live="polite"` region announces result count changes
- `aria-label` on status badges: "Status: active/expiring/etc."
- `aria-current="page"` on active pagination button
- `aria-label` on pagination buttons: "Go to page N", "Go to previous page", etc.
- `aria-busy="true"` on skeleton loading state
- `<label>` elements associated with all form controls

### Testing Notes
Run accessibility audits with:
```bash
# Using Lighthouse in Chrome DevTools:
# 1. Open Chrome DevTools (F12)
# 2. Go to Lighthouse tab
# 3. Check "Accessibility" category
# 4. Click "Analyze page load"

# Using axe DevTools browser extension:
# 1. Install axe DevTools from Chrome Web Store
# 2. Open DevTools > axe DevTools tab
# 3. Click "Scan ALL of my page"
```

## Folder Structure

```
src/
├── app/
│   ├── layout.tsx                    # Root layout
│   ├── page.tsx                      # Redirects to /inventory
│   ├── api/inventory/
│   │   ├── route.ts                  # GET /api/inventory (list with filters)
│   │   └── [id]/route.ts            # GET /api/inventory/:id
│   └── inventory/
│       ├── page.tsx                  # Inventory dashboard page
│       └── [id]/
│           ├── page.tsx              # Item detail page (Server Component)
│           └── not-found.tsx         # 404 for invalid item IDs
├── components/
│   ├── ui/
│   │   ├── Badge.tsx                 # Status badge (memoized)
│   │   ├── FilterBar.tsx             # Search + filter controls (memoized)
│   │   ├── Pagination.tsx            # Page navigation (memoized)
│   │   ├── Skeleton.tsx              # Loading skeleton
│   │   └── SortHeader.tsx            # Sortable column header (memoized)
│   └── InventoryDashboard.tsx        # Main client component orchestrator
├── hooks/
│   ├── useDebounce.ts                # Debounce hook (300ms)
│   └── useInventory.ts              # Inventory data fetching + state
└── lib/
    ├── types.ts                      # TypeScript interfaces
    ├── data-generator.ts             # 50k record generator (seeded RNG)
    ├── data-store.ts                 # Filter/sort/paginate logic
    └── utils.ts                      # Formatting helpers
```
