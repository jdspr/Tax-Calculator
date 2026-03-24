import { ChevronRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import type { TaxResults } from '@/types'
import { formatCurrency, formatPercent } from '@/lib/utils'

interface TaxBreakdownProps {
  results: TaxResults
}

export function TaxBreakdown({ results }: TaxBreakdownProps) {
  if (results.grossRevenue === 0) return null

  return (
    <div className="space-y-4">
      {/* Social contributions breakdown */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            Cotisations sociales INASTI
            <Badge variant="secondary">{formatCurrency(results.socialContributions.total)}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <BreakdownTable
            rows={[
              {
                label: `Tranche 1 (jusqu'à ${formatCurrency(72810.95)})`,
                rate: results.socialContributions.tranche1Rate,
                amount: results.socialContributions.tranche1Amount,
              },
              ...(results.socialContributions.tranche2Amount > 0
                ? [{
                    label: `Tranche 2 (jusqu'à ${formatCurrency(107300.3)})`,
                    rate: results.socialContributions.tranche2Rate,
                    amount: results.socialContributions.tranche2Amount,
                  }]
                : []),
              ...(results.socialContributions.managementFees > 0
                ? [{
                    label: 'Frais de gestion caisse',
                    rate: 4,
                    amount: results.socialContributions.managementFees,
                  }]
                : []),
            ]}
            total={results.socialContributions.total}
            totalLabel="Total cotisations"
          />
          <p className="text-xs text-muted-foreground">
            Calculées sur le revenu professionnel net de {formatCurrency(results.netIncomeBeforeCS)}.
            Versées trimestriellement à votre caisse d&apos;assurances sociales.
          </p>
        </CardContent>
      </Card>

      {/* Income tax breakdown */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            Impôt des personnes physiques (IPP)
            <Badge variant="secondary">{formatCurrency(results.incomeTax.total)}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Revenu imposable</span>
              <span className="font-medium text-foreground">{formatCurrency(results.netTaxableIncome)}</span>
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Quotité exemptée</span>
              <span className="font-medium text-foreground">−{formatCurrency(results.taxFreeQuota)}</span>
            </div>
          </div>

          <Separator />

          {/* Tax brackets */}
          {results.incomeTax.brackets.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Tranches d&apos;imposition</p>
              {results.incomeTax.brackets.map((bracket) => (
                <div key={bracket.from} className="flex items-center gap-2 text-xs">
                  <ChevronRight className="h-3 w-3 text-muted-foreground shrink-0" />
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        {formatCurrency(bracket.from)} → {bracket.to ? formatCurrency(bracket.to) : '∞'}
                      </span>
                      <Badge variant="outline" className="text-[10px] h-4">
                        {formatPercent(bracket.rate, 0)}
                      </Badge>
                    </div>
                    <div className="mt-0.5 h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full"
                        style={{ width: `${Math.min((bracket.taxableInBracket / results.netTaxableIncome) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                  <span className="font-medium w-20 text-right">{formatCurrency(bracket.taxInBracket)}</span>
                </div>
              ))}
            </div>
          )}

          <Separator />

          <BreakdownTable
            rows={[
              { label: 'Impôt brut calculé', rate: null, amount: results.incomeTax.grossTax },
              { label: 'Réduction quotité exemptée', rate: null, amount: -results.incomeTax.taxFreeReduction },
              { label: 'IPP net', rate: null, amount: results.incomeTax.netTax },
              { label: `Taxe communale`, rate: null, amount: results.incomeTax.municipalTax },
            ]}
            total={results.incomeTax.total}
            totalLabel="Total impôts"
          />
        </CardContent>
      </Card>

      {/* VAT breakdown (only if assujetti) */}
      {results.vat.vatCollected > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              TVA
              <Badge variant={results.vat.vatBalance > 0 ? 'warning' : 'success'}>
                {results.vat.vatBalance > 0 ? 'À reverser' : 'Crédit TVA'}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <BreakdownTable
              rows={[
                { label: 'TVA collectée (21% sur CA)', rate: 21, amount: results.vat.vatCollected },
                { label: 'TVA déductible (achats pro)', rate: null, amount: -results.vat.vatDeductible },
              ]}
              total={results.vat.vatBalance}
              totalLabel={results.vat.vatBalance > 0 ? 'TVA à reverser à l\'État' : 'Crédit TVA'}
            />
          </CardContent>
        </Card>
      )}

      {/* Useful tips */}
      <Card className="border-dashed">
        <CardContent className="pt-6">
          <p className="text-xs font-medium mb-3 text-muted-foreground uppercase tracking-wide">Conseils & rappels</p>
          <ul className="space-y-2 text-xs text-muted-foreground">
            <li className="flex gap-2">
              <span className="text-blue-500 shrink-0">ℹ</span>
              Versez des <strong>versements anticipés d&apos;impôts</strong> (mars, juin, sept., déc.) pour éviter la majoration de 9%.
            </li>
            <li className="flex gap-2">
              <span className="text-blue-500 shrink-0">ℹ</span>
              Les cotisations sociales sont versées <strong>trimestriellement</strong> à votre caisse sociale (jan, avr, jul, oct).
            </li>
            <li className="flex gap-2">
              <span className="text-blue-500 shrink-0">ℹ</span>
              Conservez <strong>tous les justificatifs</strong> de vos dépenses professionnelles pendant 7 ans.
            </li>
            {results.grossRevenue > 25000 && results.vat.vatBalance === 0 && (
              <li className="flex gap-2">
                <span className="text-amber-500 shrink-0">⚠</span>
                Votre CA dépasse €25.000 : vous devez vous assujettir à la TVA et déclarer en régime normal.
              </li>
            )}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}

// ─── Sub-component ────────────────────────────────────────────────────────────

function BreakdownTable({
  rows,
  total,
  totalLabel,
}: {
  rows: { label: string; rate: number | null; amount: number }[]
  total: number
  totalLabel: string
}) {
  return (
    <div className="space-y-1.5">
      {rows.map((row) => (
        <div key={row.label} className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground flex items-center gap-1.5">
            {row.label}
            {row.rate !== null && (
              <Badge variant="outline" className="text-[10px] h-4">{formatPercent(row.rate, 0)}</Badge>
            )}
          </span>
          <span className={`font-medium ${row.amount < 0 ? 'text-red-600' : ''}`}>
            {row.amount < 0 ? `−${formatCurrency(Math.abs(row.amount))}` : formatCurrency(row.amount)}
          </span>
        </div>
      ))}
      <Separator className="my-1" />
      <div className="flex items-center justify-between text-sm font-semibold">
        <span>{totalLabel}</span>
        <span>{formatCurrency(total)}</span>
      </div>
    </div>
  )
}
