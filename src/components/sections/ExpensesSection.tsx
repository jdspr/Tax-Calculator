import { useState } from 'react'
import { Plus, Trash2, Receipt, ChevronDown, ChevronUp } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { TaxSettings, ExpenseItem, ExpenseDeductionMethod, VatRate } from '@/types'
import { formatCurrency } from '@/lib/utils'
import { FORFAIT_MAX_COMMERCANT, FORFAIT_RATE_COMMERCANT } from '@/constants/belgianTaxRates'

interface ExpensesSectionProps {
  settings: TaxSettings
  onUpdate: (patch: Partial<TaxSettings>) => void
  onAddExpense: (expense: Omit<ExpenseItem, 'id'>) => void
  onUpdateExpense: (id: string, patch: Partial<Omit<ExpenseItem, 'id'>>) => void
  onRemoveExpense: (id: string) => void
}

const DEFAULT_NEW_EXPENSE: Omit<ExpenseItem, 'id'> = {
  description: '',
  amountHT: 0,
  vatRate: 21,
  professionalUsePercent: 100,
}

const COMMON_EXPENSES = [
  { description: 'Matériel informatique', vatRate: 21 as VatRate, professionalUsePercent: 100 },
  { description: 'Téléphone / Internet', vatRate: 21 as VatRate, professionalUsePercent: 80 },
  { description: 'Voiture (carburant)', vatRate: 21 as VatRate, professionalUsePercent: 75 },
  { description: 'Bureau / Local', vatRate: 21 as VatRate, professionalUsePercent: 100 },
  { description: 'Formation professionnelle', vatRate: 21 as VatRate, professionalUsePercent: 100 },
  { description: 'Logiciels / Abonnements', vatRate: 21 as VatRate, professionalUsePercent: 100 },
  { description: 'Frais de représentation', vatRate: 21 as VatRate, professionalUsePercent: 50 },
]

export function ExpensesSection({
  settings,
  onUpdate,
  onAddExpense,
  onUpdateExpense,
  onRemoveExpense,
}: ExpensesSectionProps) {
  const [newExpense, setNewExpense] = useState<Omit<ExpenseItem, 'id'>>(DEFAULT_NEW_EXPENSE)
  const [showForm, setShowForm] = useState(false)

  const totalExpensesHT = settings.expenses.reduce(
    (sum, e) => sum + e.amountHT * (e.professionalUsePercent / 100),
    0,
  )
  const forfaitAmount = Math.min(settings.grossRevenue * FORFAIT_RATE_COMMERCANT, FORFAIT_MAX_COMMERCANT)

  function handleAdd() {
    if (!newExpense.description || newExpense.amountHT <= 0) return
    onAddExpense(newExpense)
    setNewExpense(DEFAULT_NEW_EXPENSE)
    setShowForm(false)
  }

  function handleQuickAdd(template: (typeof COMMON_EXPENSES)[number]) {
    setNewExpense({ ...DEFAULT_NEW_EXPENSE, ...template })
    setShowForm(true)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Receipt className="h-5 w-5 text-purple-600" />
          Frais professionnels
        </CardTitle>
        <CardDescription>
          Ajoutez vos dépenses professionnelles pour optimiser vos déductions
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">

        {/* Deduction method */}
        <div className="space-y-2">
          <Label>Méthode de déduction</Label>
          <Select
            value={settings.expenseMethod}
            onValueChange={(v) => onUpdate({ expenseMethod: v as ExpenseDeductionMethod })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="forfait">Forfait légal (automatique)</SelectItem>
              <SelectItem value="reel">Frais réels (sur justificatifs)</SelectItem>
            </SelectContent>
          </Select>
          {settings.expenseMethod === 'forfait' && (
            <p className="text-xs text-muted-foreground">
              Le plus favorable entre le forfait ({(FORFAIT_RATE_COMMERCANT * 100).toFixed(0)}%, max {formatCurrency(FORFAIT_MAX_COMMERCANT)})
              et vos frais réels sera automatiquement appliqué.
            </p>
          )}
        </div>

        <Separator />

        {/* Expenses list */}
        {settings.expenses.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Dépenses enregistrées</Label>
              <Badge variant="secondary">{formatCurrency(totalExpensesHT)} déductibles</Badge>
            </div>
            <div className="space-y-2">
              {settings.expenses.map((expense) => (
                <ExpenseRow
                  key={expense.id}
                  expense={expense}
                  onUpdate={(patch) => onUpdateExpense(expense.id, patch)}
                  onRemove={() => onRemoveExpense(expense.id)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Quick add templates */}
        {!showForm && (
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">Ajout rapide</Label>
            <div className="flex flex-wrap gap-1.5">
              {COMMON_EXPENSES.map((template) => (
                <button
                  key={template.description}
                  onClick={() => handleQuickAdd(template)}
                  className="text-xs px-2 py-1 rounded-md border border-dashed border-muted-foreground/50 text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                >
                  + {template.description}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Add expense form */}
        {showForm ? (
          <div className="space-y-3 rounded-lg border bg-muted/30 p-4">
            <div className="flex items-center justify-between">
              <Label className="font-medium">Nouvelle dépense</Label>
              <Button variant="ghost" size="sm" onClick={() => setShowForm(false)}>
                <ChevronUp className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-2">
              <Label htmlFor="expense-desc" className="text-xs">Description</Label>
              <Input
                id="expense-desc"
                placeholder="Ex: Ordinateur portable"
                value={newExpense.description}
                onChange={(e) => setNewExpense((p) => ({ ...p, description: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="expense-amount" className="text-xs">Montant HTVA (€)</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">€</span>
                  <Input
                    id="expense-amount"
                    type="number"
                    min={0}
                    step={10}
                    placeholder="0"
                    value={newExpense.amountHT || ''}
                    onChange={(e) => setNewExpense((p) => ({ ...p, amountHT: parseFloat(e.target.value) || 0 }))}
                    className="pl-7"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs">Taux TVA</Label>
                <Select
                  value={String(newExpense.vatRate)}
                  onValueChange={(v) => setNewExpense((p) => ({ ...p, vatRate: parseInt(v) as VatRate }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">0% (exonéré)</SelectItem>
                    <SelectItem value="6">6% (réduit)</SelectItem>
                    <SelectItem value="12">12% (intermédiaire)</SelectItem>
                    <SelectItem value="21">21% (normal)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="expense-pro" className="text-xs">
                Usage professionnel: {newExpense.professionalUsePercent}%
              </Label>
              <input
                id="expense-pro"
                type="range"
                min={0}
                max={100}
                step={5}
                value={newExpense.professionalUsePercent}
                onChange={(e) => setNewExpense((p) => ({ ...p, professionalUsePercent: parseInt(e.target.value) }))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <Button onClick={handleAdd} size="sm" disabled={!newExpense.description || newExpense.amountHT <= 0}>
                <Plus className="h-4 w-4 mr-1" />
                Ajouter
              </Button>
              <Button variant="outline" size="sm" onClick={() => { setShowForm(false); setNewExpense(DEFAULT_NEW_EXPENSE) }}>
                Annuler
              </Button>
            </div>
          </div>
        ) : (
          <Button variant="outline" className="w-full" onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Ajouter une dépense
            <ChevronDown className="h-4 w-4 ml-auto" />
          </Button>
        )}

        {/* Comparison */}
        {settings.expenses.length > 0 && (
          <div className="rounded-lg bg-green-50 border border-green-200 p-3 space-y-1">
            <p className="text-xs font-medium text-green-800">Comparaison des méthodes</p>
            <div className="grid grid-cols-2 gap-2 text-xs text-green-700 mt-1">
              <div>Frais réels: <span className="font-semibold">{formatCurrency(totalExpensesHT)}</span></div>
              <div>Forfait légal: <span className="font-semibold">{formatCurrency(forfaitAmount)}</span></div>
            </div>
            <p className="text-xs text-green-600 mt-1">
              {totalExpensesHT > forfaitAmount
                ? '✓ Les frais réels sont plus avantageux'
                : '✓ Le forfait légal est plus avantageux'}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// ─── Expense Row ──────────────────────────────────────────────────────────────

interface ExpenseRowProps {
  expense: ExpenseItem
  onUpdate: (patch: Partial<Omit<ExpenseItem, 'id'>>) => void
  onRemove: () => void
}

function ExpenseRow({ expense, onUpdate, onRemove }: ExpenseRowProps) {
  const [expanded, setExpanded] = useState(false)
  const deductibleAmount = expense.amountHT * (expense.professionalUsePercent / 100)
  const vatAmount = expense.amountHT * (expense.vatRate / 100)

  return (
    <div className="rounded-lg border bg-card">
      <div className="flex items-center gap-2 p-3">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{expense.description}</p>
          <p className="text-xs text-muted-foreground">
            {formatCurrency(expense.amountHT)} HT · TVA {expense.vatRate}% ({formatCurrency(vatAmount)}) · {expense.professionalUsePercent}% pro
          </p>
        </div>
        <Badge variant="success" className="shrink-0 text-xs">
          {formatCurrency(deductibleAmount)} déductibles
        </Badge>
        <button
          onClick={() => setExpanded((p) => !p)}
          className="text-muted-foreground hover:text-foreground"
        >
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
        <button onClick={onRemove} className="text-muted-foreground hover:text-destructive">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {expanded && (
        <div className="border-t p-3 space-y-3 bg-muted/30">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Description</Label>
              <Input
                value={expense.description}
                onChange={(e) => onUpdate({ description: e.target.value })}
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Montant HTVA (€)</Label>
              <Input
                type="number"
                min={0}
                value={expense.amountHT || ''}
                onChange={(e) => onUpdate({ amountHT: parseFloat(e.target.value) || 0 })}
                className="h-8 text-xs"
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Usage pro: {expense.professionalUsePercent}%</Label>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={expense.professionalUsePercent}
              onChange={(e) => onUpdate({ professionalUsePercent: parseInt(e.target.value) })}
              className="w-full accent-primary"
            />
          </div>
        </div>
      )}
    </div>
  )
}
