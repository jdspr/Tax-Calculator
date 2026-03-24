import { TrendingDown, Wallet, PiggyBank, Percent } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { ChargesChart } from '@/components/results/ChargesChart'
import type { TaxResults } from '@/types'
import { formatCurrency, formatPercent } from '@/lib/utils'

interface TaxSummaryProps {
  results: TaxResults
}

export function TaxSummary({ results }: TaxSummaryProps) {
  const hasRevenue = results.grossRevenue > 0

  if (!hasRevenue) {
    return (
      <Card className="sticky top-6">
        <CardHeader>
          <CardTitle>Résumé fiscal</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground space-y-2">
            <Wallet className="h-10 w-10 opacity-30" />
            <p className="text-sm">Entrez votre chiffre d&apos;affaires pour voir vos estimations fiscales</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const effectiveRateColor =
    results.effectiveRate < 25
      ? 'text-green-600'
      : results.effectiveRate < 40
        ? 'text-amber-600'
        : 'text-red-600'

  return (
    <Card className="sticky top-6">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle>Résumé fiscal 2024</CardTitle>
          <Badge variant={results.effectiveRate < 30 ? 'success' : 'warning'}>
            {formatPercent(results.effectiveRate)} taux effectif
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">

        {/* Main KPIs */}
        <div className="grid grid-cols-2 gap-3">
          <SummaryKPI
            icon={<Wallet className="h-4 w-4 text-green-600" />}
            label="Revenu net estimé"
            value={formatCurrency(results.netIncomeAfterAll)}
            highlight
          />
          <SummaryKPI
            icon={<Percent className="h-4 w-4 text-slate-600" />}
            label="Taux effectif"
            value={formatPercent(results.effectiveRate)}
            valueClassName={effectiveRateColor}
          />
          <SummaryKPI
            icon={<TrendingDown className="h-4 w-4 text-blue-600" />}
            label="Cotisations sociales"
            value={formatCurrency(results.socialContributions.total)}
          />
          <SummaryKPI
            icon={<PiggyBank className="h-4 w-4 text-purple-600" />}
            label="Impôt total"
            value={formatCurrency(results.incomeTax.total)}
          />
        </div>

        <Separator />

        {/* Income waterfall */}
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Calcul du revenu net</p>
          <WaterfallRow label="Chiffre d'affaires brut" value={results.grossRevenue} />
          <WaterfallRow
            label={`Frais professionnels ${results.expenseFlatRateUsed ? '(forfait)' : '(réels)'}`}
            value={-results.professionalExpenses}
            indent
          />
          <WaterfallRow
            label="Revenu professionnel net"
            value={results.netIncomeBeforeCS}
            bold
          />
          <WaterfallRow
            label="Cotisations sociales"
            value={-results.socialContributions.total}
            indent
          />
          <WaterfallRow
            label="Revenu imposable"
            value={results.netTaxableIncome}
            bold
          />
          <WaterfallRow
            label={`Quotité exemptée (${formatCurrency(results.taxFreeQuota)})`}
            value={0}
            note="déduite des tranches"
            indent
          />
          <WaterfallRow
            label="Impôt des personnes physiques"
            value={-results.incomeTax.netTax}
            indent
          />
          <WaterfallRow
            label={`Taxe communale (${formatPercent(results.incomeTax.municipalTax > 0 ? (results.incomeTax.municipalTax / results.incomeTax.netTax) * 100 : 0)})`}
            value={-results.incomeTax.municipalTax}
            indent
          />
        </div>

        <Separator />

        <div className="flex items-center justify-between rounded-lg bg-primary/5 border border-primary/20 p-3">
          <div>
            <p className="text-sm font-semibold">Revenu net après impôts</p>
            <p className="text-xs text-muted-foreground">Estimation annuelle</p>
          </div>
          <p className="text-xl font-bold text-primary">{formatCurrency(results.netIncomeAfterAll)}</p>
        </div>

        {/* VAT note */}
        {results.vat.vatBalance > 0 && (
          <div className="rounded-lg bg-amber-50 border border-amber-200 p-3">
            <p className="text-xs font-medium text-amber-800">TVA à reverser à l&apos;État</p>
            <p className="text-lg font-bold text-amber-700">{formatCurrency(results.vat.vatBalance)}</p>
            <p className="text-xs text-amber-600 mt-1">
              Collectée: {formatCurrency(results.vat.vatCollected)} – Déductible: {formatCurrency(results.vat.vatDeductible)}
            </p>
          </div>
        )}

        <Separator />

        <ChargesChart results={results} />

        <p className="text-[10px] text-muted-foreground text-center">
          Estimation indicative. Consultez un comptable agréé pour votre situation exacte.
        </p>
      </CardContent>
    </Card>
  )
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function SummaryKPI({
  icon,
  label,
  value,
  highlight,
  valueClassName,
}: {
  icon: React.ReactNode
  label: string
  value: string
  highlight?: boolean
  valueClassName?: string
}) {
  return (
    <div className={`rounded-lg border p-3 space-y-1 ${highlight ? 'bg-primary/5 border-primary/20' : ''}`}>
      <div className="flex items-center gap-1.5 text-muted-foreground">
        {icon}
        <span className="text-xs">{label}</span>
      </div>
      <p className={`text-base font-semibold ${valueClassName ?? ''}`}>{value}</p>
    </div>
  )
}

function WaterfallRow({
  label,
  value,
  bold,
  indent,
  note,
}: {
  label: string
  value: number
  bold?: boolean
  indent?: boolean
  note?: string
}) {
  const isNegative = value < 0
  const isZero = value === 0

  return (
    <div className={`flex items-baseline justify-between text-sm ${indent ? 'pl-4' : ''} ${bold ? 'font-semibold' : ''}`}>
      <span className={`text-${bold ? 'foreground' : 'muted-foreground'} text-xs`}>
        {indent && <span className="mr-1 text-muted-foreground/40">–</span>}
        {label}
        {note && <span className="text-[10px] text-muted-foreground ml-1">({note})</span>}
      </span>
      {!isZero && (
        <span className={isNegative ? 'text-red-600' : 'text-green-700'}>
          {isNegative ? '−' : '+'}{formatCurrency(Math.abs(value))}
        </span>
      )}
    </div>
  )
}
