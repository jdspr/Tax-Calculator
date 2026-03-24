import { User, Building2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { TaxSettings } from '@/types'
import { MUNICIPAL_TAX_RATES, TAX_FREE_BASE } from '@/constants/belgianTaxRates'
import { formatPercent } from '@/lib/utils'

interface PersonalInfoSectionProps {
  settings: TaxSettings
  onUpdate: (patch: Partial<TaxSettings>) => void
}

export function PersonalInfoSection({ settings, onUpdate }: PersonalInfoSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5 text-green-600" />
          Situation personnelle
        </CardTitle>
        <CardDescription>
          Ces données affectent votre quotité exemptée et la taxe communale
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">

        {/* Dependent children */}
        <div className="space-y-2">
          <Label htmlFor="children">Enfants à charge</Label>
          <Select
            value={String(settings.dependentChildren)}
            onValueChange={(v) => onUpdate({ dependentChildren: parseInt(v) })}
          >
            <SelectTrigger id="children">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                <SelectItem key={n} value={String(n)}>
                  {n === 0 ? 'Aucun enfant à charge' : `${n} enfant${n > 1 ? 's' : ''} à charge`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            Augmente la quotité exemptée d&apos;impôt
          </p>
        </div>

        {/* Tax-free quota */}
        <div className="space-y-2">
          <Label htmlFor="tax-free">Quotité exemptée de base (€)</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">€</span>
            <Input
              id="tax-free"
              type="number"
              min={0}
              step={10}
              value={settings.taxFreeBase}
              onChange={(e) => onUpdate({ taxFreeBase: parseFloat(e.target.value) || TAX_FREE_BASE })}
              className="pl-7"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Valeur par défaut: {TAX_FREE_BASE.toLocaleString('fr-BE')} € (2024)
          </p>
        </div>

        {/* Municipality */}
        <div className="space-y-2">
          <Label className="flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5" />
            Commune
          </Label>
          <Select
            value={Object.entries(MUNICIPAL_TAX_RATES).find(([, rate]) => rate === settings.municipalTaxRate)?.[0] ?? 'custom'}
            onValueChange={(v) => {
              if (v === 'custom') return
              onUpdate({ municipalTaxRate: MUNICIPAL_TAX_RATES[v] ?? settings.municipalTaxRate })
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Choisir une commune" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(MUNICIPAL_TAX_RATES).map(([name, rate]) => (
                <SelectItem key={name} value={name}>
                  {name} — {formatPercent(rate)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Custom municipal rate */}
        <div className="space-y-2">
          <Label htmlFor="municipal-rate">
            Taux centimes additionnels communaux: {formatPercent(settings.municipalTaxRate)}
          </Label>
          <input
            id="municipal-rate"
            type="range"
            min={0}
            max={12}
            step={0.1}
            value={settings.municipalTaxRate}
            onChange={(e) => onUpdate({ municipalTaxRate: parseFloat(e.target.value) })}
            className="w-full accent-primary"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>0%</span>
            <span>6%</span>
            <span>12%</span>
          </div>
        </div>

        {/* Management fees */}
        <div className="flex items-center justify-between rounded-lg border p-3">
          <div className="space-y-0.5">
            <Label htmlFor="mgmt-fees" className="text-sm">Frais de gestion caisse sociale</Label>
            <p className="text-xs text-muted-foreground">+4% sur les cotisations sociales</p>
          </div>
          <Switch
            id="mgmt-fees"
            checked={settings.includeManagementFees}
            onCheckedChange={(checked) => onUpdate({ includeManagementFees: checked })}
          />
        </div>

      </CardContent>
    </Card>
  )
}
