# Mortex International ERP — Requirements

## Product intent
Build a professional Android/iOS textile-export ERP for Mortex International using `REPORTING_MASTER.xlsx` as the source dataset and operational reporting baseline.

## Source workbook coverage
The workbook contains 14 reporting sheets: Order Requirements, Fabric Recipes, Yarn Stock, Yarn Requirements, Yarn Ledger, Production Entry, Order Summary, Salary Summary, Fabric Ledger, Greige Stock, Machine List, Size Weights, Stock History, and Yarn Stock On Date.

## MVP workflows
- Executive dashboard with active PO count, produced fabric kg, production value, greige stock, pending yarn bags, and operational alerts.
- Order Requirements: searchable POs with buyer, style/article, recipe, fabric type, GSM, fiber, color, size quantities, total pieces, fabric requirement, yarn bags, dates, and status.
- Yarn control: stock by count/brand, yarn requirements per PO, issued vs balance bags, contract balance, and shortage/partial alerts.
- Yarn Stock Report: reproduce the primary `Yarn Stock` worksheet layout with only its visible columns (Yarn Count, Brand, Balance Bags, Total Bags Issued, Contract Bags, Contract Balance); keep workbook-hidden columns and hidden reference rows excluded from the report.
- Production: machine/operator/shift production entries, cumulative kg, required kg, balance, rate, earnings, and review indicators for invalid workbook formulas.
- Greige and fabric ledgers: produced, issued to dyeing, returned, balance, percentage completion, and status.
- Master data/reporting: recipes, machine list, salary summary, size weights, workbook import metadata.
- Wages & reports: daily, weekly, mid-monthly (1–15 or 16–month end), and monthly production/wages reports with operator, machine, shift, kg, rate, amount, days worked, and exceptions.
- Printable reports: one-click A4 print-preview/report output with portrait-safe layout and print-only content.
- Multi-user access: each team member signs in through the starter's Manus OAuth flow; users are persisted in the users table and carry an admin/user role for future module permissions.
- Mobile-first portrait layout suitable for one-handed use, with bottom navigation and detail modals.

## Software review UX requirements
- Keep one bottom navigation only: Home, Entry, Yarn, Orders, Reports, and More; retain older operational routes under More.
- Home is a start-work dashboard with Today kg, Month kg, Yarn bags, Open P.Os, a truthful yarn warning/health state, Do now tiles, and Look at links.
- Yarn must use plain-language views for Stock, What to buy, Running out, Vs fabric, and Contracts; rarely used workbook views remain discoverable without changing source data.
- Working pages show one-line tips that can be closed, with a More control to hide or show tips on the device.
- More includes an eight-step How to use guide for team onboarding.
- Use professional colored tiles, shadows, elevation, and press feedback while preserving the existing data, calculations, reports, login flow, and PWA/Web Preview behavior.
- When `REPORTING_MASTER.xlsx` is saved, the running ERP watches the source file, debounces the change, re-imports the workbook, and refreshes the managed database automatically; set `REPORTING_MASTER_AUTO_SYNC=false` to disable this behavior.
- Every primary tab and operational row must provide a working click target for detailed history; the Mortex logo at the top-left always returns to Home.
- Knitter Balance must reconcile yarn issue kg to fabric received/returned kg by P.O., apply 1% allowed ghati, and show issued, loss, received, expected, and remaining balance totals.
- Operator wages must support daily, weekly, mid-monthly, and monthly periods, with operator-level details and A4 printable output.

## Data rules
- Preserve raw values from the workbook where possible.
- Treat Excel formula errors such as `#REF!` as `needs_review` rather than presenting them as operational amounts.
- Seed the normalized managed database from the supplied workbook snapshot.
- Keep a source snapshot file and importer in the repository so the import is repeatable.

## Access and security
- Use the initialized Manus-managed backend and database.
- Keep the first operational preview read-focused and usable without blocking the owner on account setup.
- Leave the starter auth/session plumbing intact for adding role-based permissions to protected mutations in the next milestone.

## Delivery acceptance
- App renders as an Android/iOS-oriented Expo application and remains usable in Web Preview.
- Dashboard and all four primary tabs load meaningful workbook-backed data.
- Search/filter interactions work locally in the app.
- Database schema, seed script, diagnostics, and targeted tests pass.
