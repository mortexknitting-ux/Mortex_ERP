# Mortex International ERP — Architecture & Design

## Design options considered
- **Industrial Command Center** (0.06): dense but calm operational surfaces with navy, copper, slate, and signal colors.
- **Soft SaaS Blue** (0.03): friendly rounded cards and bright blue navigation.
- **Textile Atelier** (0.08): warm cream canvas with fabric-inspired muted accents.

## Chosen direction: Industrial Command Center

### Design movement
A modern industrial control-room aesthetic influenced by textile mill dashboards: high signal-to-noise, disciplined spacing, precise metrics, and premium export-house restraint.

### Core principles
1. **Read the plant at a glance:** every screen starts with a compact operational summary.
2. **Status has a language:** copper for action, teal for healthy flow, amber for attention, red only for risk.
3. **Dense data, generous breathing room:** tables become stacked mobile cards; long details reveal progressively.
4. **No decorative noise:** charts and badges earn their space by helping a production decision.

### Color philosophy
Deep navy anchors trust and shift-floor authority. Copper is Mortex’s signature action color, echoing yarn and brass hardware without feeling ornamental. Cool slate surfaces keep long sessions comfortable, while teal/amber/rose are reserved for operational state.

### Layout paradigm
A left-aligned vertical command rail on desktop/Web Preview becomes a bottom tab rail on mobile. Dashboard sections use a horizontal metric strip, then an alert queue, then activity cards. Lists prioritize one dominant identity line and a second line of production context; details are opened in a bottom-sheet-like modal.

### Signature elements
- Small uppercase section labels with generous tracking.
- Copper “loom line” accent: a 3px vertical rail or underline on active/high-priority modules.
- Compact status pills that encode operational state without relying on color alone.

### Interaction philosophy
Taps should reveal operational context, not surprise navigation. Search is always near the data it filters. Actions are explicit and reversible in the preview milestone. Pull-to-refresh and a refresh button are available on data-heavy views.

### Animation
Use subtle 160–220ms opacity/translate transitions only where supported; avoid looping decoration. Pressed states darken the surface and slightly compress cards. Loading uses skeleton shimmer only if a real async request is pending.

### Typography system
Use the platform system sans for reliable Android/iOS rendering. Headlines are bold and compact; metric numbers are large with tabular-feeling weight; labels are uppercase, 11–12px, tracked, and muted. No more than three text sizes compete in one card.

### Brand essence
**Mortex Control** is the operational cockpit for a textile exporter that wants every PO, yarn bag, machine, and greige roll visible before the shift changes. Personality: precise, grounded, dependable.

### Brand voice
- Headline: **“Today’s plant picture.”**
- CTA: **“Open production queue”** / **“Review yarn gaps”**.

### Wordmark & logo
A compact “M” monogram made from two interlocking copper yarn paths on a navy square. It reads as Mortex at small launcher-icon sizes and as a woven mark at larger sizes.

### Signature brand color
**Mortex Copper `#C77B45`** — used for primary actions, active tab indicators, and high-intent callouts.

## Technical architecture
- Fixed managed Expo Router / React Native / TypeScript / NativeWind starter.
- Backend: existing Express/tRPC server with Drizzle ORM and managed MySQL-compatible database.
- Data import: `scripts/import_reporting_master.py` converts the supplied workbook into `data/reporting-master.json`; `scripts/seed-reporting.ts` inserts it into normalized ERP tables.
- API: read-oriented `erp` tRPC procedures for dashboard aggregates and module lists; current preview also uses a deterministic local fallback when the API is unavailable.
- Frontend: bottom tabs for Dashboard, Orders, Production, Stock, and Reports; reusable metric cards, status pills, list cards, modal detail panels, and a print-ready A4 report view.
- Runtime: preserve fixed API port 3000 and Metro/Web Preview port 8081.

## Operational data model
`erpOrders`, `erpRecipes`, `erpYarnStock`, `erpYarnRequirements`, `erpYarnLedger`, `erpProduction`, `erpGreigeStock`, `erpFabricLedger`, `erpMachines`, `erpSalarySummary`, and `erpImportBatches` extend the starter `users` table without changing the starter auth contract. Wages reports aggregate `erpProduction` by selected date range and retain operator/machine detail from `PD_with_Daily_Report.xlsx` as the reporting reference. The starter's Manus OAuth creates one persisted user record per signed-in team member; owner accounts are admins and other accounts are users.
