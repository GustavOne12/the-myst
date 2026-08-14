import { useState } from 'react'
import { CalendarRange, Check, Pencil, Plus } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { EmptyState } from '@/components/ui/empty-state'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PageHeader } from '@/components/ui/page-header'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useAccounts } from '@/hooks/use-accounts'
import { useCategories } from '@/hooks/use-categories'
import {
  useCreateInstallmentPlan,
  useInstallments,
  usePayInstallmentPart,
  useUpdateInstallmentPlan,
} from '@/hooks/use-installments'
import { formatCurrency, formatDate } from '@/lib/format'
import type { InstallmentPart, InstallmentPlan, InstallmentStatus } from '@/types'

const statusLabel: Record<InstallmentStatus, string> = {
  Pending: 'A pagar',
  Paid: 'Pago',
  Cancelled: 'Cancelado',
}

const statusVariant = {
  Pending: 'warning',
  Paid: 'success',
  Cancelled: 'secondary',
} as const

function InstallmentPlanForm({
  open,
  onOpenChange,
  plan,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  plan?: InstallmentPlan
}) {
  const createPlan = useCreateInstallmentPlan()
  const updatePlan = useUpdateInstallmentPlan()
  const { data: accounts } = useAccounts()
  const { data: categories } = useCategories()
  const isEditing = Boolean(plan)

  const [description, setDescription] = useState(plan?.description ?? '')
  const [totalAmount, setTotalAmount] = useState(plan ? String(plan.totalAmount) : '')
  const [installmentsCount, setInstallmentsCount] = useState(plan ? String(plan.installmentsCount) : '3')
  const [firstDueDate, setFirstDueDate] = useState(
    plan?.firstDueDate ?? new Date().toISOString().slice(0, 10),
  )
  const [paymentAccountId, setPaymentAccountId] = useState(plan?.paymentAccountId ?? '')
  const [categoryId, setCategoryId] = useState(plan?.categoryId ?? '')
  const [error, setError] = useState<string | null>(null)

  const reset = () => {
    setDescription(plan?.description ?? '')
    setTotalAmount(plan ? String(plan.totalAmount) : '')
    setInstallmentsCount(plan ? String(plan.installmentsCount) : '3')
    setFirstDueDate(plan?.firstDueDate ?? new Date().toISOString().slice(0, 10))
    setPaymentAccountId(plan?.paymentAccountId ?? '')
    setCategoryId(plan?.categoryId ?? '')
    setError(null)
  }

  const isPending = createPlan.isPending || updatePlan.isPending

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!description.trim() || !totalAmount || !paymentAccountId || !categoryId) return

    const data = {
      description: description.trim(),
      totalAmount: Number(totalAmount),
      installmentsCount: Number(installmentsCount),
      firstDueDate,
      paymentAccountId,
      categoryId,
    }

    setError(null)
    try {
      if (plan) {
        await updatePlan.mutateAsync({ id: plan.id, data })
      } else {
        await createPlan.mutateAsync(data)
      }
      reset()
      onOpenChange(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível salvar o parcelamento.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{isEditing ? 'Editar parcelamento' : 'Novo parcelamento'}</DialogTitle>
            <DialogDescription>
              {isEditing
                ? 'Alterações no valor ou no número de parcelas regeneram as parcelas ainda não pagas.'
                : 'Todas as parcelas são geradas automaticamente na linha do tempo da conta escolhida.'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="ins-description">Descrição</Label>
              <Input
                id="ins-description"
                placeholder="Ex.: Notebook em 12x"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="ins-total">Valor total</Label>
                <Input
                  id="ins-total"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0,00"
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ins-count">Parcelas</Label>
                <Input
                  id="ins-count"
                  type="number"
                  min="2"
                  max="120"
                  value={installmentsCount}
                  onChange={(e) => setInstallmentsCount(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ins-first">Primeira em</Label>
                <Input
                  id="ins-first"
                  type="date"
                  value={firstDueDate}
                  onChange={(e) => setFirstDueDate(e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="ins-account">Conta de pagamento</Label>
                <Select value={paymentAccountId} onValueChange={setPaymentAccountId}>
                  <SelectTrigger id="ins-account">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {(accounts ?? []).map((account) => (
                      <SelectItem key={account.id} value={account.id}>
                        {account.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ins-category">Categoria</Label>
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger id="ins-category">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {(categories ?? [])
                      .filter((c) => c.type === 'Expense')
                      .map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <DialogFooter>
            {error && (
              <p className="mb-3 w-full rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
                {error}
              </p>
            )}
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Salvando...' : isEditing ? 'Salvar alterações' : 'Criar parcelamento'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function PayInstallmentDialog({
  plan,
  part,
  onOpenChange,
}: {
  plan: InstallmentPlan
  part: InstallmentPart
  onOpenChange: (v: boolean) => void
}) {
  const payPart = usePayInstallmentPart()
  const { data: accounts } = useAccounts()
  const [date, setDate] = useState(part.dueDate)
  const [accountId, setAccountId] = useState(plan.paymentAccountId)
  const [amount, setAmount] = useState(String(part.amount))
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!date || !accountId || !amount) return

    setError(null)
    try {
      await payPart.mutateAsync({
        planId: plan.id,
        partNumber: part.number,
        data: { date, accountId, amount: Number(amount) },
      })
      onOpenChange(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível pagar a parcela.')
    }
  }

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Pagar parcela</DialogTitle>
            <DialogDescription>
              {plan.description} — {part.number}ª parcela
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="pay-date">Data do pagamento</Label>
                <Input id="pay-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pay-amount">Valor pago</Label>
                <Input
                  id="pay-amount"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0,00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="pay-account">Conta de pagamento</Label>
              <Select value={accountId} onValueChange={setAccountId}>
                <SelectTrigger id="pay-account">
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {(accounts ?? []).map((account) => (
                    <SelectItem key={account.id} value={account.id}>
                      {account.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            {error && (
              <p className="mb-3 w-full rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
                {error}
              </p>
            )}
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={payPart.isPending}>
              {payPart.isPending ? 'Pagando...' : 'Confirmar pagamento'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function InstallmentCard({ plan }: { plan: InstallmentPlan }) {
  const paidCount = plan.parts.filter((p) => p.status === 'Paid').length
  const pendingCount = plan.parts.filter((p) => p.status === 'Pending').length
  const progress = plan.totalAmount > 0 ? Math.round((plan.paidAmount / plan.totalAmount) * 100) : 0
  const [editing, setEditing] = useState(false)
  const [paying, setPaying] = useState<InstallmentPart | null>(null)

  return (
    <Card className="flex flex-col transition-shadow hover:shadow-card-hover">
      <CardHeader className="flex-row items-start justify-between space-y-0">
        <div>
          <CardTitle className="text-base">{plan.description}</CardTitle>
          <CardDescription>
            {plan.installmentsCount} parcelas · {paidCount} pagas
            {plan.categoryName ? ` · ${plan.categoryName}` : ''}
          </CardDescription>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <span className="text-xs text-muted">
            {plan.status === 'Active' ? 'Ativo' : plan.status === 'Completed' ? 'Concluído' : 'Cancelado'}
          </span>
          <Button variant="ghost" size="icon" aria-label="Editar parcelamento" onClick={() => setEditing(true)}>
            <Pencil className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        <div>
          <div className="flex items-baseline justify-between">
            <p className="text-lg font-semibold tracking-tight tabular-nums">{formatCurrency(plan.totalAmount)}</p>
            <p className="text-xs text-muted">
              falta <strong className="font-semibold text-foreground">{formatCurrency(plan.remainingAmount)}</strong>
            </p>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-background">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">
            Parcelas {pendingCount > 0 ? `(${pendingCount} a pagar)` : '(todas pagas)'}
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {plan.parts.map((part) => (
              <div
                key={part.number}
                className="flex flex-col gap-1 rounded-lg border border-border px-3 py-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="shrink-0 text-xs font-semibold">{part.number}ª</span>
                    <span className="shrink-0 text-sm tabular-nums">{formatCurrency(part.amount)}</span>
                  </div>
                  {part.status === 'Pending' ? (
                    <Button variant="outline" size="sm" onClick={() => setPaying(part)}>
                      <Check /> Pagar
                    </Button>
                  ) : (
                    <Badge variant={statusVariant[part.status]}>{statusLabel[part.status]}</Badge>
                  )}
                </div>
                <p className="text-xs text-muted">Vence em {formatDate(part.dueDate)}</p>
              </div>
            ))}
          </div>
        </div>
      </CardContent>

      {editing && (
        <InstallmentPlanForm open onOpenChange={setEditing} plan={plan} />
      )}
      {paying && <PayInstallmentDialog plan={plan} part={paying} onOpenChange={(v) => { if (!v) setPaying(null) }} />}
    </Card>
  )
}

export function InstallmentsPage() {
  const { data: plans, isLoading } = useInstallments()
  const [dialogOpen, setDialogOpen] = useState(false)

  return (
    <div className="space-y-8">
      <PageHeader
        title="Parcelamentos"
        description="Compras parceladas com geração automática de todas as parcelas."
        actions={
          <Button onClick={() => setDialogOpen(true)}>
            <Plus /> Novo parcelamento
          </Button>
        }
      />

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-72 rounded-xl" />
          ))}
        </div>
      ) : (plans?.length ?? 0) === 0 ? (
        <EmptyState
          icon={CalendarRange}
          title="Nenhum parcelamento cadastrado"
          description="Cadastre compras parceladas e cada parcela aparecerá na linha do tempo e na projeção."
          action={
            <Button onClick={() => setDialogOpen(true)}>
              <Plus /> Criar parcelamento
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {plans!.map((plan) => (
            <InstallmentCard key={plan.id} plan={plan} />
          ))}
        </div>
      )}

      <InstallmentPlanForm open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  )
}
