import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { TaxResults } from '@/types'
import { formatCurrency, formatPercent } from '@/lib/utils'

interface ChargesChartProps {
  results: TaxResults
}

const COLORS = {
  net: '#22c55e',
  cotisations: '#3b82f6',
  ippe: '#8b5cf6',
  communale: '#a78bfa',
  frais: '#f59e0b',
}

export function ChargesChart({ results }: ChargesChartProps) {
  if (results.grossRevenue === 0) return null

  const data = [
    {
      name: 'Revenu net',
      value: Math.max(0, results.netIncomeAfterAll),
      color: COLORS.net,
      description: 'Ce que vous gardez',
    },
    {
      name: 'Cotisations sociales',
      value: results.socialContributions.total,
      color: COLORS.cotisations,
      description: 'INASTI',
    },
    {
      name: 'IPP',
      value: results.incomeTax.netTax,
      color: COLORS.ippe,
      description: 'Impôt des personnes physiques',
    },
    {
      name: 'Taxe communale',
      value: results.incomeTax.municipalTax,
      color: COLORS.communale,
      description: 'Centimes additionnels',
    },
    {
      name: 'Frais professionnels',
      value: results.professionalExpenses,
      color: COLORS.frais,
      description: results.expenseFlatRateUsed ? 'Forfait légal' : 'Frais réels',
    },
  ].filter((d) => d.value > 0)

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Répartition du chiffre d&apos;affaires</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={95}
                paddingAngle={2}
                dataKey="value"
              >
                {data.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} stroke="transparent" />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip total={results.grossRevenue} />} />
              <Legend
                content={<CustomLegend data={data} total={results.grossRevenue} />}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Center label overlay — shown via absolute positioning trick */}
        <div className="text-center -mt-2 text-xs text-muted-foreground">
          CA total : <span className="font-semibold text-foreground">{formatCurrency(results.grossRevenue)}</span>
        </div>
      </CardContent>
    </Card>
  )
}

// ─── Custom Tooltip ───────────────────────────────────────────────────────────

function CustomTooltip({
  active,
  payload,
  total,
}: {
  active?: boolean
  payload?: Array<{ payload: { name: string; value: number; description: string; color: string } }>
  total: number
}) {
  if (!active || !payload?.length) return null
  const item = payload[0].payload
  return (
    <div className="rounded-lg border bg-white shadow-lg p-3 text-xs space-y-1">
      <div className="flex items-center gap-2 font-semibold">
        <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: item.color }} />
        {item.name}
      </div>
      <div className="text-muted-foreground">{item.description}</div>
      <div className="font-bold text-sm">{formatCurrency(item.value)}</div>
      <div className="text-muted-foreground">{formatPercent((item.value / total) * 100)} du CA</div>
    </div>
  )
}

// ─── Custom Legend ────────────────────────────────────────────────────────────

function CustomLegend({
  data,
  total,
}: {
  data: Array<{ name: string; value: number; color: string }>
  total: number
}) {
  return (
    <ul className="flex flex-col gap-1 mt-2">
      {data.map((item) => (
        <li key={item.name} className="flex items-center justify-between text-xs">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span className="inline-block h-2.5 w-2.5 rounded-sm shrink-0" style={{ background: item.color }} />
            {item.name}
          </span>
          <span className="font-medium tabular-nums">
            {formatPercent((item.value / total) * 100, 0)}
          </span>
        </li>
      ))}
    </ul>
  )
}
