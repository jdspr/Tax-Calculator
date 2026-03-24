export type ActivityType = 'commercant_artisan' | 'profession_liberale' | 'autre'
export type SocialStatus = 'principal' | 'complementaire' | 'starter'
export type VatRegime = 'franchise' | 'normal'
export type ExpenseDeductionMethod = 'forfait' | 'reel'
export type VatRate = 0 | 6 | 12 | 21

export interface ExpenseItem {
  id: string
  description: string
  amountHT: number
  vatRate: VatRate
  professionalUsePercent: number
}

export interface TaxSettings {
  // Revenue
  grossRevenue: number
  activityType: ActivityType
  vatRegime: VatRegime

  // Social status
  socialStatus: SocialStatus

  // Expenses
  expenseMethod: ExpenseDeductionMethod
  expenses: ExpenseItem[]

  // Personal situation
  municipalTaxRate: number        // % (e.g. 7.5)
  dependentChildren: number
  taxFreeBase: number             // quotité exemptée de base

  // Options
  includeManagementFees: boolean
}

export interface SocialContributionsResult {
  tranche1Amount: number
  tranche1Rate: number
  tranche2Amount: number
  tranche2Rate: number
  totalBeforeFees: number
  managementFees: number
  total: number
}

export interface IncomeTaxBracket {
  from: number
  to: number | null
  rate: number
  taxableInBracket: number
  taxInBracket: number
}

export interface IncomeTaxResult {
  grossTax: number
  taxFreeReduction: number
  netTax: number
  brackets: IncomeTaxBracket[]
  municipalTax: number
  total: number
}

export interface VatResult {
  vatCollected: number
  vatDeductible: number
  vatBalance: number
  vatRecoveredOnExpenses: number
}

export interface TaxResults {
  grossRevenue: number
  professionalExpenses: number
  expenseFlatRateUsed: boolean
  netIncomeBeforeCS: number
  socialContributions: SocialContributionsResult
  netTaxableIncome: number
  taxFreeQuota: number
  incomeTax: IncomeTaxResult
  vat: VatResult
  totalCharges: number
  netIncomeAfterAll: number
  effectiveRate: number
}
