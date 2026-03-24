// Belgian Tax Rates 2024-2025
// Sources: SPF Finances, INASTI

// ─── Income Tax Brackets (IPP 2024) ───────────────────────────────────────────
export const INCOME_TAX_BRACKETS = [
  { from: 0,      to: 16320,  rate: 0.25 },
  { from: 16320,  to: 28800,  rate: 0.40 },
  { from: 28800,  to: 49840,  rate: 0.45 },
  { from: 49840,  to: null,   rate: 0.50 },
] as const

// ─── Tax-Free Quota (Quotité Exemptée) ────────────────────────────────────────
export const TAX_FREE_BASE = 10570 // 2024

// Tax-free amounts per dependent child
export const TAX_FREE_PER_CHILD: Record<number, number> = {
  1: 1920,
  2: 4950,
  3: 11100,
  4: 17940,
}
export const TAX_FREE_ADDITIONAL_CHILD = 6840 // per child beyond 4

// ─── INASTI Social Contributions ──────────────────────────────────────────────
export const INASTI_TRANCHE_1_LIMIT = 72810.95
export const INASTI_TRANCHE_2_LIMIT = 107300.30
export const INASTI_RATE_TRANCHE_1 = 0.205   // 20.5%
export const INASTI_RATE_TRANCHE_2 = 0.1416  // 14.16%

// Management fees of the social secretariat (~4% of contributions)
export const INASTI_MANAGEMENT_FEES_RATE = 0.04

// Minimum annual contributions (principal activity, 2024)
export const INASTI_MIN_ANNUAL_PRINCIPAL = 3596.60  // 4 × 899.15
export const INASTI_MIN_ANNUAL_COMPLEMENTAIRE = 385.76

// ─── Professional Expenses Flat Rate ──────────────────────────────────────────
export const FORFAIT_RATE_COMMERCANT = 0.30
export const FORFAIT_MAX_COMMERCANT = 5750    // € max 2024

export const FORFAIT_RATE_LIBERAL_BRACKET_1_LIMIT = 7020
export const FORFAIT_RATE_LIBERAL_1 = 0.287
export const FORFAIT_RATE_LIBERAL_BRACKET_2_LIMIT = 13950
export const FORFAIT_RATE_LIBERAL_2 = 0.10
export const FORFAIT_RATE_LIBERAL_BRACKET_3_LIMIT = 23220
export const FORFAIT_RATE_LIBERAL_3 = 0.05
export const FORFAIT_RATE_LIBERAL_4 = 0.03

// ─── VAT ──────────────────────────────────────────────────────────────────────
export const VAT_FRANCHISE_THRESHOLD = 25000 // €/year

// ─── Municipal Tax Range ──────────────────────────────────────────────────────
export const MUNICIPAL_TAX_DEFAULT = 7.5   // % — national average
export const MUNICIPAL_TAX_MIN = 0
export const MUNICIPAL_TAX_MAX = 12

// ─── Common municipalities with their rates ───────────────────────────────────
export const MUNICIPAL_TAX_RATES: Record<string, number> = {
  'Bruxelles': 8.0,
  'Anderlecht': 9.0,
  'Ixelles': 8.5,
  'Schaerbeek': 9.0,
  'Molenbeek': 9.0,
  'Forest': 9.0,
  'Liège': 8.8,
  'Charleroi': 8.0,
  'Namur': 7.5,
  'Gand': 7.6,
  'Anvers': 7.0,
  'Bruges': 7.0,
  'Louvain': 7.0,
  'Autre': 7.5,
}
