import type {
  TaxSettings,
  TaxResults,
  SocialContributionsResult,
  IncomeTaxResult,
  IncomeTaxBracket,
  VatResult,
} from '@/types'
import {
  INCOME_TAX_BRACKETS,
  TAX_FREE_PER_CHILD,
  TAX_FREE_ADDITIONAL_CHILD,
  INASTI_TRANCHE_1_LIMIT,
  INASTI_TRANCHE_2_LIMIT,
  INASTI_RATE_TRANCHE_1,
  INASTI_RATE_TRANCHE_2,
  INASTI_MANAGEMENT_FEES_RATE,
  INASTI_MIN_ANNUAL_PRINCIPAL,
  INASTI_MIN_ANNUAL_COMPLEMENTAIRE,
  FORFAIT_RATE_COMMERCANT,
  FORFAIT_MAX_COMMERCANT,
  FORFAIT_RATE_LIBERAL_BRACKET_1_LIMIT,
  FORFAIT_RATE_LIBERAL_1,
  FORFAIT_RATE_LIBERAL_BRACKET_2_LIMIT,
  FORFAIT_RATE_LIBERAL_2,
  FORFAIT_RATE_LIBERAL_BRACKET_3_LIMIT,
  FORFAIT_RATE_LIBERAL_3,
  FORFAIT_RATE_LIBERAL_4,
} from '@/constants/belgianTaxRates'

// ─── Professional Expenses ────────────────────────────────────────────────────

function calcForfaitLiberal(income: number): number {
  let forfait = 0
  const b1 = Math.min(income, FORFAIT_RATE_LIBERAL_BRACKET_1_LIMIT)
  forfait += b1 * FORFAIT_RATE_LIBERAL_1
  if (income > FORFAIT_RATE_LIBERAL_BRACKET_1_LIMIT) {
    const b2 = Math.min(income - FORFAIT_RATE_LIBERAL_BRACKET_1_LIMIT, FORFAIT_RATE_LIBERAL_BRACKET_2_LIMIT - FORFAIT_RATE_LIBERAL_BRACKET_1_LIMIT)
    forfait += b2 * FORFAIT_RATE_LIBERAL_2
  }
  if (income > FORFAIT_RATE_LIBERAL_BRACKET_2_LIMIT) {
    const b3 = Math.min(income - FORFAIT_RATE_LIBERAL_BRACKET_2_LIMIT, FORFAIT_RATE_LIBERAL_BRACKET_3_LIMIT - FORFAIT_RATE_LIBERAL_BRACKET_2_LIMIT)
    forfait += b3 * FORFAIT_RATE_LIBERAL_3
  }
  if (income > FORFAIT_RATE_LIBERAL_BRACKET_3_LIMIT) {
    forfait += (income - FORFAIT_RATE_LIBERAL_BRACKET_3_LIMIT) * FORFAIT_RATE_LIBERAL_4
  }
  return forfait
}

export function calculateProfessionalExpenses(settings: TaxSettings): {
  amount: number
  usedFlatRate: boolean
} {
  const { grossRevenue, activityType, expenseMethod, expenses } = settings

  // Calculate actual deductible expenses (professional use portion, HT)
  const actualExpensesTotal = expenses.reduce((sum, e) => {
    const professionalAmount = e.amountHT * (e.professionalUsePercent / 100)
    return sum + professionalAmount
  }, 0)

  if (expenseMethod === 'reel') {
    return { amount: actualExpensesTotal, usedFlatRate: false }
  }

  // Calculate flat-rate (forfait)
  let forfait = 0
  if (activityType === 'commercant_artisan' || activityType === 'autre') {
    forfait = Math.min(grossRevenue * FORFAIT_RATE_COMMERCANT, FORFAIT_MAX_COMMERCANT)
  } else {
    forfait = calcForfaitLiberal(grossRevenue)
  }

  // Belgian tax law: taxpayer automatically benefits from the most favorable amount
  if (actualExpensesTotal > forfait) {
    return { amount: actualExpensesTotal, usedFlatRate: false }
  }
  return { amount: forfait, usedFlatRate: true }
}

// ─── Social Contributions (INASTI) ───────────────────────────────────────────

export function calculateSocialContributions(
  netIncomeBeforeCS: number,
  socialStatus: TaxSettings['socialStatus'],
  includeManagementFees: boolean,
): SocialContributionsResult {
  let tranche1Amount = 0
  let tranche2Amount = 0

  if (netIncomeBeforeCS > 0) {
    tranche1Amount = Math.min(netIncomeBeforeCS, INASTI_TRANCHE_1_LIMIT) * INASTI_RATE_TRANCHE_1
    if (netIncomeBeforeCS > INASTI_TRANCHE_1_LIMIT) {
      const inTranche2 = Math.min(netIncomeBeforeCS - INASTI_TRANCHE_1_LIMIT, INASTI_TRANCHE_2_LIMIT - INASTI_TRANCHE_1_LIMIT)
      tranche2Amount = inTranche2 * INASTI_RATE_TRANCHE_2
    }
  }

  let totalBeforeFees = tranche1Amount + tranche2Amount

  // Apply minimum contributions
  if (socialStatus === 'principal') {
    totalBeforeFees = Math.max(totalBeforeFees, INASTI_MIN_ANNUAL_PRINCIPAL)
  } else if (socialStatus === 'complementaire') {
    // No minimum if income is very low — simplified
    if (netIncomeBeforeCS > 1881.76) {
      totalBeforeFees = Math.max(totalBeforeFees, INASTI_MIN_ANNUAL_COMPLEMENTAIRE)
    }
  }
  // Starters may have reduced contributions — keeping simplified here

  const managementFees = includeManagementFees
    ? totalBeforeFees * INASTI_MANAGEMENT_FEES_RATE
    : 0

  return {
    tranche1Amount,
    tranche1Rate: INASTI_RATE_TRANCHE_1 * 100,
    tranche2Amount,
    tranche2Rate: INASTI_RATE_TRANCHE_2 * 100,
    totalBeforeFees,
    managementFees,
    total: totalBeforeFees + managementFees,
  }
}

// ─── Income Tax (IPP) ─────────────────────────────────────────────────────────

function calcTaxFreeQuota(dependentChildren: number, taxFreeBase: number): number {
  let total = taxFreeBase
  if (dependentChildren === 0) return total
  if (dependentChildren <= 4) {
    total += TAX_FREE_PER_CHILD[dependentChildren] ?? 0
  } else {
    total += (TAX_FREE_PER_CHILD[4] ?? 0) + (dependentChildren - 4) * TAX_FREE_ADDITIONAL_CHILD
  }
  return total
}

export function calculateIncomeTax(
  netTaxableIncome: number,
  dependentChildren: number,
  taxFreeBase: number,
  municipalTaxRate: number,
): IncomeTaxResult {
  const taxFreeQuota = calcTaxFreeQuota(dependentChildren, taxFreeBase)
  const taxableAfterQuota = Math.max(0, netTaxableIncome - taxFreeQuota)

  const brackets: IncomeTaxBracket[] = []
  let grossTax = 0

  for (const bracket of INCOME_TAX_BRACKETS) {
    if (taxableAfterQuota <= bracket.from) break
    const top = bracket.to ?? Infinity
    const taxableInBracket = Math.min(taxableAfterQuota, top) - bracket.from
    const taxInBracket = taxableInBracket * bracket.rate
    grossTax += taxInBracket
    brackets.push({
      from: bracket.from,
      to: bracket.to,
      rate: bracket.rate * 100,
      taxableInBracket,
      taxInBracket,
    })
  }

  // Tax-free quota reduction: calculate tax on quotité exemptée and subtract
  // Simplified: apply the lowest bracket rate to the quota
  const taxFreeReduction = Math.min(taxFreeQuota, 16320) * 0.25
  const netTax = Math.max(0, grossTax - taxFreeReduction)

  const municipalTax = netTax * (municipalTaxRate / 100)

  return {
    grossTax,
    taxFreeReduction,
    netTax,
    brackets,
    municipalTax,
    total: netTax + municipalTax,
  }
}

// ─── VAT ──────────────────────────────────────────────────────────────────────

export function calculateVat(settings: TaxSettings): VatResult {
  const { grossRevenue, vatRegime, expenses } = settings

  if (vatRegime === 'franchise') {
    return {
      vatCollected: 0,
      vatDeductible: 0,
      vatBalance: 0,
      vatRecoveredOnExpenses: 0,
    }
  }

  // Normal VAT regime — 21% on revenue (simplified: assumes all revenue is at 21%)
  const vatCollected = grossRevenue * 0.21

  // VAT recoverable on professional expenses
  const vatRecoveredOnExpenses = expenses.reduce((sum, e) => {
    const vatAmount = e.amountHT * (e.vatRate / 100)
    const professionalPortion = vatAmount * (e.professionalUsePercent / 100)
    return sum + professionalPortion
  }, 0)

  const vatBalance = vatCollected - vatRecoveredOnExpenses

  return {
    vatCollected,
    vatDeductible: vatRecoveredOnExpenses,
    vatBalance,
    vatRecoveredOnExpenses,
  }
}

// ─── Master Calculation ───────────────────────────────────────────────────────

export function calculateTaxes(settings: TaxSettings): TaxResults {
  const { grossRevenue, socialStatus, dependentChildren, taxFreeBase, municipalTaxRate, includeManagementFees } = settings

  const { amount: professionalExpenses, usedFlatRate } = calculateProfessionalExpenses(settings)

  const netIncomeBeforeCS = Math.max(0, grossRevenue - professionalExpenses)

  const socialContributions = calculateSocialContributions(
    netIncomeBeforeCS,
    socialStatus,
    includeManagementFees,
  )

  const netTaxableIncome = Math.max(0, netIncomeBeforeCS - socialContributions.total)

  const incomeTax = calculateIncomeTax(
    netTaxableIncome,
    dependentChildren,
    taxFreeBase,
    municipalTaxRate,
  )

  const taxFreeQuota = calcTaxFreeQuota(dependentChildren, taxFreeBase)

  const vat = calculateVat(settings)

  const totalCharges = socialContributions.total + incomeTax.total

  const netIncomeAfterAll = netIncomeBeforeCS - totalCharges

  const effectiveRate = grossRevenue > 0 ? (totalCharges / grossRevenue) * 100 : 0

  return {
    grossRevenue,
    professionalExpenses,
    expenseFlatRateUsed: usedFlatRate,
    netIncomeBeforeCS,
    socialContributions,
    netTaxableIncome,
    taxFreeQuota,
    incomeTax,
    vat,
    totalCharges,
    netIncomeAfterAll,
    effectiveRate,
  }
}
