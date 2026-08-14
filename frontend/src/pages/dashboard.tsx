import { useState } from 'react'
import { CalendarClock, PieChart, TrendingUp } from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart as RechartsPie,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { useQuery } from '@tanstack/react-query'

import { api } from '@/lib/api'
import { cn } from '@/lib/utils'
import { formatCurrency } from '@/lib/format'
import type { ApiHealth } from '@/types'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { PageHeader } from '@/components/ui/page-header'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAccounts } from '@/hooks/use-accounts'
import { useExpensesByCategory, useProjectionOverview } from '@/hooks/use-projection'

type PeriodMode = 'current' | 'next' | '3' | '6' | '12'

const periodOptions: { value: PeriodMode; label: string; months: number; offset: number }[] = [
  { value: 'current', label: 'Mês atual', months: 1, offset: 0 },
  { value: 'next', label: 'Próximo mês', months: 1, offset: 1 },
  { value: '3', label: 'Próximos 3 meses', months: 3, offset: 0 },
  { value: '6', label: 'Próximos 6 meses', months: 6, offset: 0 },
  { value: '12', label: 'Próximos 12 meses', months: 12, offset: 0 },
]

function ApiStatus() {
  const { data } = useQuery({
    queryKey: ['health'],
    queryFn: () => api.get<ApiHealth>('/health'),
    refetchInterval: 30_000,
  })

  return (
    <span className="inline-flex items-center gap-2 text-xs text-muted">
      <span className={data ? 'h-2 w-2 rounded-full bg-success' : 'h-2 w-2 rounded-full bg-warning'} />
      {data ? 'API conectada' : 'Conectando...'}
    </span>
  )
}

const monthLabel = (month: string) =>
  new Date(`${month}T00:00:00`).toLocaleDateString('pt-BR', { month: 'short' })

function ProjectionChart({ data }: { data: { label: string; balance: number }[] }) {
  const positive = data.every((d) => d.balance >= 0)

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="balanceFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={positive ? '#14b8a6' : '#f43f5e'} stopOpacity={0.25} />
              <stop offset="100%" stopColor={positive ? '#14b8a6' : '#f43f5e'} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border" vertical={false} />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12 }}
            tickMargin={8}
            className="text-muted"
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12 }}
            width={72}
            tickFormatter={(value: number) =>
              value >= 1000 || value <= -1000 ? `${Math.round(value / 1000)}k` : String(value)
            }
            className="text-muted"
          />
          <Tooltip
            formatter={(value) => [formatCurrency(Number(value)), 'Saldo previsto']}
            contentStyle={{
              borderRadius: 12,
              border: '1px solid var(--color-border)',
              background: 'var(--color-surface)',
            }}
          />
          <Area
            type="monotone"
            dataKey="balance"
            stroke={positive ? '#14b8a6' : '#f43f5e'}
            strokeWidth={2}
            fill="url(#balanceFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

function ProjectionSummary({
  month,
  variationLabel,
}: {
  month: { month: string; openingBalance: number; closingBalance: number; net: number }
  variationLabel: string
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-1 py-6 text-center">
      <p className="text-sm text-muted">Saldo previsto para o fim do mês</p>
      <p className="text-3xl font-semibold tracking-tight tabular-nums">{formatCurrency(month.closingBalance)}</p>
      <p className="mt-1 text-sm text-muted">
        Abre {monthLabel(month.month)} em {formatCurrency(month.openingBalance)} · {variationLabel}{' '}
        <span className={cn('font-medium tabular-nums', month.net >= 0 ? 'text-success' : 'text-danger')}>
          {formatCurrency(month.net)}
        </span>
      </p>
    </div>
  )
}

function CategoryTooltip({
  active,
  payload,
  total,
}: {
  active?: boolean
  payload?: { payload: { name: string; value: number } }[]
  total: number
}) {
  if (!active || !payload?.length) return null
  const data = payload[0].payload
  const percent = total > 0 ? (data.value / total) * 100 : 0

  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-2 text-sm shadow-card-hover">
      <p className="font-medium">{data.name}</p>
      <p className="tabular-nums">{formatCurrency(data.value)}</p>
      <p className="text-xs text-muted">
        {percent.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%
      </p>
    </div>
  )
}

export function DashboardPage() {
  const { data: accounts, isLoading: accountsLoading } = useAccounts()
  const [period, setPeriod] = useState<PeriodMode>('6')
  const option = periodOptions.find((o) => o.value === period)!
  const overviewMonths = option.offset === 1 ? option.months + 1 : option.months
  const { data: projection, isLoading: projectionLoading } = useProjectionOverview(overviewMonths)
  const { data: categoryExpenses, isLoading: categoryLoading } = useExpensesByCategory(
    option.months,
    option.offset,
  )

  const currentBalance = projection?.currentBalance ?? 0
  const months = projection?.months ?? []

  const summaryIndex = option.offset === 1 ? 1 : 0
  const summary = months[summaryIndex]
  const chartData = months.slice(option.offset === 1 ? 1 : 0).map((m) => ({
    label: monthLabel(m.month),
    balance: m.closingBalance,
  }))

  const projectedIncome = summary?.income ?? 0
  const projectedExpense = summary?.expense ?? 0
  const nextNet = months[summaryIndex + 1] ? months[summaryIndex + 1].income - months[summaryIndex + 1].expense : 0
  const periodNet = months.reduce((sum, m) => sum + m.net, 0)

  const donutData = (categoryExpenses ?? []).map((c) => ({
    name: c.categoryName ?? 'Sem categoria',
    value: c.amount,
    color: c.categoryColor ?? '#64748b',
  }))
  const donutTotal = donutData.reduce((sum, d) => sum + d.value, 0)

  const singleMonth = period === 'current' || period === 'next'
  const situationTitle = period === 'next' ? 'Próximo mês' : 'Situação do mês'

  return (
    <div className="space-y-8">
      <PageHeader
        title="Visão geral"
        description={new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        actions={
          <>
            <Select value={period} onValueChange={(v) => setPeriod(v as PeriodMode)}>
              <SelectTrigger className="w-48" aria-label="Período da projeção">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {periodOptions.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <ApiStatus />
          </>
        }
      />

      <section className="space-y-2">
        <p className="text-sm text-muted">Saldo Atual</p>
        <p className="text-4xl font-semibold tracking-tight tabular-nums">
          {projectionLoading ? '—' : formatCurrency(currentBalance)}
        </p>
        <p className="text-sm text-muted">
          {accountsLoading
            ? 'Calculando...'
            : `${(accounts?.length ?? 0) === 1 ? '1 conta registrada' : `${accounts?.length ?? 0} contas registradas`}`}
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Projeção de saldo</CardTitle>
            <span className="text-xs text-muted">{option.label}</span>
          </CardHeader>
          <CardContent>
            {projectionLoading ? (
              <Skeleton className="h-64 w-full rounded-xl" />
            ) : chartData.length > 0 && !singleMonth ? (
              <ProjectionChart data={chartData} />
            ) : summary ? (
              <ProjectionSummary month={summary} variationLabel="variação prevista" />
            ) : (
              <EmptyState
                icon={TrendingUp}
                title="Projeção em construção"
                description="Adicione contas, recorrências e parcelamentos para ver a projeção de saldo."
              />
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{situationTitle}</CardTitle>
            {summary && (
              <CardDescription>
                {period === 'current'
                  ? 'Como o mês deve terminar'
                  : `Saldo previsto para ${monthLabel(summary.month)}`}
              </CardDescription>
            )}
          </CardHeader>
          <CardContent className="space-y-6">
            {projectionLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-20 w-full rounded-xl" />
                <Skeleton className="h-10 w-full rounded-xl" />
                <Skeleton className="h-10 w-full rounded-xl" />
              </div>
            ) : summary ? (
              <>
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-xs font-medium uppercase tracking-wide text-muted">Entradas</span>
                    <span className="text-base font-semibold tabular-nums text-success">
                      {formatCurrency(projectedIncome)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-xs font-medium uppercase tracking-wide text-muted">Saídas</span>
                    <span className="text-base font-semibold tabular-nums text-danger">
                      {formatCurrency(projectedExpense)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-xs font-medium uppercase tracking-wide text-muted">Resultado</span>
                    <span
                      className={cn(
                        'text-base font-semibold tabular-nums',
                        projectedIncome - projectedExpense >= 0 ? 'text-success' : 'text-danger',
                      )}
                    >
                      {formatCurrency(projectedIncome - projectedExpense)}
                    </span>
                  </div>
                </div>
                {singleMonth ? (
                  <dl className="space-y-2 text-sm">
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-muted">Saldo no fim do mês</dt>
                      <dd className="font-medium tabular-nums">{formatCurrency(summary.closingBalance)}</dd>
                    </div>
                  </dl>
                ) : (
                  <>
                    <div className="h-px bg-border" />
                    <dl className="space-y-2 text-sm">
                      <div className="flex items-center justify-between gap-4">
                        <dt className="text-muted">
                          Próximo mês ({months[summaryIndex + 1] ? monthLabel(months[summaryIndex + 1].month) : '—'})
                        </dt>
                        <dd className="font-medium tabular-nums">{formatCurrency(nextNet)}</dd>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <dt className="text-muted">Economia projetada ({option.months}m)</dt>
                        <dd className="font-medium tabular-nums">{formatCurrency(periodNet)}</dd>
                      </div>
                    </dl>
                  </>
                )}
              </>
            ) : (
              <EmptyState
                icon={CalendarClock}
                title="Sem projeção ainda"
                description="Crie recorrências e parcelamentos para ver a situação do mês."
              />
            )}
          </CardContent>
        </Card>
      </section>

      <section>
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Saídas por categoria</CardTitle>
            <span className="text-xs text-muted">{option.label}</span>
          </CardHeader>
          <CardContent>
            {categoryLoading ? (
              <Skeleton className="h-64 w-full rounded-xl" />
            ) : donutData.length === 0 ? (
              <EmptyState
                icon={PieChart}
                title="Nenhuma saída prevista"
                description="As despesas do período aparecem aqui por categoria."
              />
            ) : (
              <div className="grid items-center gap-8 md:grid-cols-2">
                <div className="mx-auto h-60 w-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPie>
                      <Pie
                        data={donutData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={62}
                        outerRadius={88}
                        paddingAngle={2}
                        stroke="var(--color-surface)"
                      >
                        {donutData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<CategoryTooltip total={donutTotal} />} />
                    </RechartsPie>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3">
                  {donutData.map((entry) => {
                    const percent = donutTotal > 0 ? (entry.value / donutTotal) * 100 : 0
                    return (
                      <div key={entry.name} className="flex items-center gap-3 text-sm">
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: entry.color }} />
                        <span className="min-w-0 flex-1 truncate text-foreground">{entry.name}</span>
                        <span className="shrink-0 tabular-nums text-muted">
                          {percent.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%
                        </span>
                        <span className="w-24 shrink-0 text-right font-medium tabular-nums">
                          {formatCurrency(entry.value)}
                        </span>
                      </div>
                    )
                  })}
                  <div className="flex items-center justify-between border-t border-border pt-3 text-sm">
                    <span className="text-muted">Total de saídas</span>
                    <span className="font-semibold tabular-nums">{formatCurrency(donutTotal)}</span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
