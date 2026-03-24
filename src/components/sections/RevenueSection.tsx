import { Euro, Info } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { TaxSettings, ActivityType, VatRegime, SocialStatus } from '@/types'
import { VAT_FRANCHISE_THRESHOLD } from '@/constants/belgianTaxRates'
import { formatCurrency } from '@/lib/utils'

interface RevenueSectionProps {
  settings: TaxSettings
  onUpdate: (patch: Partial<TaxSettings>) => void
}

export function RevenueSection({ settings, onUpdate }: RevenueSectionProps) {
  const isOverVatThreshold = settings.grossRevenue > VAT_FRANCHISE_THRESHOLD

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Euro className="h-5 w-5 text-blue-600" />
          Chiffre d&apos;affaires & Activité
        </CardTitle>
        <CardDescription>
          Renseignez votre revenu annuel brut et le type d&apos;activité
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Revenue */}
        <div className="space-y-2">
          <Label htmlFor="revenue">Chiffre d&apos;affaires annuel (€ HTVA)</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">€</span>
            <Input
              id="revenue"
              type="number"
              min={0}
              step={100}
              placeholder="0"
              value={settings.grossRevenue || ''}
              onChange={(e) => onUpdate({ grossRevenue: parseFloat(e.target.value) || 0 })}
              className="pl-7"
            />
          </div>
          {isOverVatThreshold && (
            <div className="flex items-center gap-1.5 text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-md p-2">
              <Info className="h-3.5 w-3.5 shrink-0" />
              Votre CA dépasse {formatCurrency(VAT_FRANCHISE_THRESHOLD)} — vous devez vous assujettir à la TVA.
            </div>
          )}
        </div>

        {/* Activity Type */}
        <div className="space-y-2">
          <Label>Type d&apos;activité</Label>
          <Select
            value={settings.activityType}
            onValueChange={(v) => onUpdate({ activityType: v as ActivityType })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="commercant_artisan">Commerçant / Artisan</SelectItem>
              <SelectItem value="profession_liberale">Profession libérale</SelectItem>
              <SelectItem value="autre">Autre</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            Influence le calcul du forfait de frais professionnels
          </p>
        </div>

        {/* VAT Regime */}
        <div className="space-y-2">
          <Label>Régime TVA</Label>
          <Select
            value={settings.vatRegime}
            onValueChange={(v) => onUpdate({ vatRegime: v as VatRegime })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="franchise">
                Franchise TVA (CA ≤ {formatCurrency(VAT_FRANCHISE_THRESHOLD)})
              </SelectItem>
              <SelectItem value="normal">Assujetti TVA normal (CA {'>'} {formatCurrency(VAT_FRANCHISE_THRESHOLD)})</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Social Status */}
        <div className="space-y-2">
          <Label>Statut social</Label>
          <Select
            value={settings.socialStatus}
            onValueChange={(v) => onUpdate({ socialStatus: v as SocialStatus })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="principal">Indépendant à titre principal</SelectItem>
              <SelectItem value="complementaire">Indépendant à titre complémentaire</SelectItem>
              <SelectItem value="starter">Starter (1ère année)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {settings.vatRegime === 'normal' && (
          <div className="rounded-lg bg-blue-50 border border-blue-200 p-3 space-y-1">
            <p className="text-xs font-medium text-blue-800">Régime TVA normal</p>
            <p className="text-xs text-blue-700">
              Vous collectez 21% de TVA sur vos ventes et pouvez récupérer la TVA sur vos achats professionnels.
              La TVA n&apos;impacte pas votre revenu net.
            </p>
          </div>
        )}

        {settings.socialStatus === 'starter' && (
          <Badge variant="success" className="text-xs">
            En tant que starter, vos cotisations provisoires peuvent être réduites. Contactez votre caisse d&apos;assurances sociales.
          </Badge>
        )}
      </CardContent>
    </Card>
  )
}
