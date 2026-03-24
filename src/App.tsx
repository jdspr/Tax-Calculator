import { Calculator } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { RevenueSection } from '@/components/sections/RevenueSection'
import { ExpensesSection } from '@/components/sections/ExpensesSection'
import { PersonalInfoSection } from '@/components/sections/PersonalInfoSection'
import { TaxSummary } from '@/components/results/TaxSummary'
import { TaxBreakdown } from '@/components/results/TaxBreakdown'
import { useTaxCalculator } from '@/hooks/useTaxCalculator'

export default function App() {
  const { settings, results, updateSettings, addExpense, updateExpense, removeExpense } = useTaxCalculator()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
              <Calculator className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-semibold">Calculateur Fiscal</h1>
              <p className="text-xs text-slate-500">Indépendant Belgique 2024</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-xs text-slate-500">
            <a href="https://www.inasti.be" target="_blank" rel="noopener noreferrer" className="hover:text-slate-900 transition-colors">INASTI</a>
            <span>·</span>
            <a href="https://finances.belgium.be" target="_blank" rel="noopener noreferrer" className="hover:text-slate-900 transition-colors">SPF Finances</a>
          </div>
        </div>
      </header>

      {/* Main layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left column — inputs */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">Estimez vos charges fiscales</h2>
              <p className="text-slate-500 mt-1 text-sm">
                Renseignez votre situation pour obtenir une estimation de vos cotisations sociales et impôts en tant qu&apos;indépendant belge.
              </p>
            </div>

            <Separator />

            <Tabs defaultValue="revenue" className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="revenue">Revenus</TabsTrigger>
                <TabsTrigger value="expenses">Frais pro</TabsTrigger>
                <TabsTrigger value="personal">Situation</TabsTrigger>
              </TabsList>

              <TabsContent value="revenue">
                <RevenueSection settings={settings} onUpdate={updateSettings} />
              </TabsContent>

              <TabsContent value="expenses">
                <ExpensesSection
                  settings={settings}
                  onUpdate={updateSettings}
                  onAddExpense={addExpense}
                  onUpdateExpense={updateExpense}
                  onRemoveExpense={removeExpense}
                />
              </TabsContent>

              <TabsContent value="personal">
                <PersonalInfoSection settings={settings} onUpdate={updateSettings} />
              </TabsContent>
            </Tabs>

            {/* Detailed breakdown */}
            {results.grossRevenue > 0 && (
              <div className="pt-2">
                <h3 className="text-lg font-semibold mb-4 text-slate-900">Détail du calcul</h3>
                <TaxBreakdown results={results} />
              </div>
            )}
          </div>

          {/* Right column — sticky summary */}
          <div className="lg:col-span-1">
            <TaxSummary results={results} />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t mt-12 py-6 bg-white/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-400 space-y-1">
          <p>Calculateur indicatif — législation fiscale belge 2024.</p>
          <p>
            Sources:{' '}
            <a href="https://www.inasti.be" target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-700">INASTI</a>
            {' · '}
            <a href="https://finances.belgium.be" target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-700">SPF Finances</a>
          </p>
          <p>Consultez un expert-comptable agréé pour votre déclaration officielle.</p>
        </div>
      </footer>
    </div>
  )
}
