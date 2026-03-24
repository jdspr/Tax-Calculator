import { useState, useMemo } from 'react'
import type { TaxSettings, ExpenseItem } from '@/types'
import { calculateTaxes } from '@/lib/taxCalculations'
import { TAX_FREE_BASE, MUNICIPAL_TAX_DEFAULT } from '@/constants/belgianTaxRates'

const defaultSettings: TaxSettings = {
  grossRevenue: 0,
  activityType: 'commercant_artisan',
  vatRegime: 'franchise',
  socialStatus: 'principal',
  expenseMethod: 'forfait',
  expenses: [],
  municipalTaxRate: MUNICIPAL_TAX_DEFAULT,
  dependentChildren: 0,
  taxFreeBase: TAX_FREE_BASE,
  includeManagementFees: true,
}

export function useTaxCalculator() {
  const [settings, setSettings] = useState<TaxSettings>(defaultSettings)

  const results = useMemo(() => calculateTaxes(settings), [settings])

  function updateSettings(patch: Partial<TaxSettings>) {
    setSettings((prev) => ({ ...prev, ...patch }))
  }

  function addExpense(expense: Omit<ExpenseItem, 'id'>) {
    const newExpense: ExpenseItem = {
      ...expense,
      id: crypto.randomUUID(),
    }
    setSettings((prev) => ({
      ...prev,
      expenses: [...prev.expenses, newExpense],
    }))
  }

  function updateExpense(id: string, patch: Partial<Omit<ExpenseItem, 'id'>>) {
    setSettings((prev) => ({
      ...prev,
      expenses: prev.expenses.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }))
  }

  function removeExpense(id: string) {
    setSettings((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }))
  }

  return {
    settings,
    results,
    updateSettings,
    addExpense,
    updateExpense,
    removeExpense,
  }
}
