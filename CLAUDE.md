# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server (http://localhost:5173)
npm run build    # TypeScript check + Vite production build
npm run preview  # Preview production build
```

> Node.js is at `C:\Program Files\nodejs` — add to PATH if needed: `export PATH="$PATH:/c/Program Files/nodejs"`

## Architecture

**Stack**: Vite + React 18 + TypeScript · Tailwind CSS v4 (`@tailwindcss/vite`) · shadcn/ui (Radix UI primitives)

**Path alias**: `@/` → `src/`

### Data flow

```
useTaxCalculator (hook)
  └── TaxSettings (state)
        └── calculateTaxes() (pure function)
              └── TaxResults (computed)
```

All tax logic is pure and side-effect free in `src/lib/taxCalculations.ts`. The hook in `src/hooks/useTaxCalculator.ts` owns the state. Components are purely presentational.

### Key files

| File | Purpose |
|------|---------|
| `src/constants/belgianTaxRates.ts` | All Belgian tax rates/thresholds (2024) — update yearly |
| `src/lib/taxCalculations.ts` | Core calculation logic: expenses, INASTI, IPP, VAT |
| `src/hooks/useTaxCalculator.ts` | State management (settings + derived results) |
| `src/types/index.ts` | All TypeScript types |

### Tax calculation order

1. Professional expenses (forfait vs réel — best of two auto-selected)
2. Net income before social contributions
3. INASTI social contributions (20.5% / 14.16% tranches + optional mgmt fees)
4. Net taxable income = net income − social contributions
5. IPP income tax on progressive brackets (25/40/45/50%)
6. Municipal tax on IPP net
7. VAT balance (only in normal VAT regime)

### Belgian tax rates (2024)

- **IPP brackets**: 25% (0–16,320€), 40% (16,320–28,800€), 45% (28,800–49,840€), 50% (>49,840€)
- **INASTI**: 20.5% up to €72,810.95, then 14.16% up to €107,300.30
- **VAT franchise threshold**: €25,000/year
- **Professional expense forfait**: 30% of revenue, max €5,750 (commerçant/artisan)

### shadcn/ui components

Components are in `src/components/ui/` and were created manually (not via CLI). They use Radix UI primitives + CVA for variants. Tailwind CSS v4 uses CSS variable-based theming defined in `src/index.css`.
