import { useState } from 'react'
import { Info, Plus, Repeat } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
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
  useCreateRecurrence,
  useRecurrences,
  useRegisterRecurrence,
} from '@/hooks/use-recurrences'
import { formatCurrency, formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Recurrence, RecurrenceFrequency, TransactionType } from '@/types'

const frequencyLabel: Record<RecurrenceFrequency, string> = {
  Monthly: 'Mensal',
  Weekly: 'Semanal',
  Biweekly: 'Quinzenal',
  Yearly: 'Anual',
  Custom: 'Personalizado',
}

function NewRecurrenceDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const createRecurrence = useCreateRecurrence()
  const { data: accounts } = useAccounts()
  const { data: categories } = useCategories()

  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [type, setType] = useState<TransactionType>('Expense')
  const [frequency, setFrequency] = useState<RecurrenceFrequency>('Monthly')
  const [interval, setInterval] = useState('1')
  const [dayOfMonth, setDayOfMonth] = useState(new Date().getDate().toString())
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10))
  const [endDate, setEndDate] = useState('')
  const [accountId, setAccountId] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [error, setError] = useState<string | null>(null)

  const categoriesOfType = (categories ?? []).filter((c) => c.type === type)

  const reset = () => {
    setDescription('')
    setAmount('')
    setType('Expense')
    setFrequency('Monthly')
    setInterval('1')
    setDayOfMonth(new Date().getDate().toString())
    setStartDate(new Date().toISOString().slice(0, 10))
    setEndDate('')
    setAccountId('')
    setCategoryId('')
    setError(null)
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!description.trim() || !amount || !categoryId) return
    if (!accountId) {
      setError('Selecione a conta da recorrência.')
      return
    }

    setError(null)
    try {
      await createRecurrence.mutateAsync({
        description: description.trim(),
        amount: Number(amount),
        type,
        frequency,
        interval: Number(interval) || 1,
        dayOfMonth: Number(dayOfMonth) || 1,
        startDate,
        endDate: endDate || undefined,
        accountId,
        categoryId,
      })
      reset()
      onOpenChange(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível criar a recorrência.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Nova recorrência</DialogTitle>
            <DialogDescription>
              Eventos que se repetem (salário, aluguel, assinaturas) e alimentam a projeção automaticamente.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="rec-description">Descrição</Label>
              <Input
                id="rec-description"
                placeholder="Ex.: Aluguel, Salário, Netflix"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="rec-type">Tipo</Label>
                <Select value={type} onValueChange={(v) => setType(v as TransactionType)}>
                  <SelectTrigger id="rec-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Expense">Despesa</SelectItem>
                    <SelectItem value="Income">Receita</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="rec-amount">Valor</Label>
                <Input
                  id="rec-amount"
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

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="rec-frequency">Frequência</Label>
                <Select value={frequency} onValueChange={(v) => setFrequency(v as RecurrenceFrequency)}>
                  <SelectTrigger id="rec-frequency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(frequencyLabel).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="rec-interval">Intervalo</Label>
                <Input
                  id="rec-interval"
                  type="number"
                  min="1"
                  value={interval}
                  onChange={(e) => setInterval(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rec-day">Dia do mês</Label>
                <Input
                  id="rec-day"
                  type="number"
                  min="1"
                  max="31"
                  value={dayOfMonth}
                  onChange={(e) => setDayOfMonth(e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="rec-start">Início</Label>
                <Input
                  id="rec-start"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rec-end">Fim (opcional)</Label>
                <Input
                  id="rec-end"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="rec-account">Conta</Label>
                <Select value={accountId} onValueChange={setAccountId}>
                  <SelectTrigger id="rec-account">
                    <SelectValue placeholder="Selecione uma conta" />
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
                <Label htmlFor="rec-category">Categoria</Label>
                <Select value={categoryId} onValueChange={setCategoryId} key={type}>
                  <SelectTrigger id="rec-category">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {categoriesOfType.map((category) => (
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
            <Button type="submit" disabled={createRecurrence.isPending}>
              {createRecurrence.isPending ? 'Salvando...' : 'Criar recorrência'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function RegisterOccurrenceDialog({
  recurrence,
  onOpenChange,
}: {
  recurrence: Recurrence
  onOpenChange: (v: boolean) => void
}) {
  const register = useRegisterRecurrence()
  const { data: accounts } = useAccounts()
  const { data: categories } = useCategories()

  const today = new Date().toISOString().slice(0, 10)
  const [date, setDate] = useState(recurrence.nextOccurrence ?? today)
  const [accountId, setAccountId] = useState(recurrence.accountId ?? '')
  const [amount, setAmount] = useState(String(recurrence.amount))
  const [description, setDescription] = useState(recurrence.description)
  const [categoryId, setCategoryId] = useState(recurrence.categoryId ?? '')
  const [error, setError] = useState<string | null>(null)

  const categoriesOfType = (categories ?? []).filter((c) => c.type === recurrence.type)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!date || !accountId || !amount) return

    setError(null)
    try {
      await register.mutateAsync({
        id: recurrence.id,
        data: {
          date,
          accountId,
          amount: Number(amount),
          description: description.trim() || undefined,
          categoryId: categoryId || undefined,
        },
      })
      onOpenChange(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível registrar a ocorrência.')
    }
  }

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Registrar ocorrência</DialogTitle>
            <DialogDescription>
              Registra uma movimentação real na conta para este evento. A recorrência em si não cria
              transações sozinha.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="flex items-center justify-between gap-4 rounded-lg bg-surface-2 px-3 py-2 text-sm">
              <span className="truncate text-muted">{recurrence.description}</span>
              <span className={cn('shrink-0 font-semibold tabular-nums', recurrence.type === 'Income' ? 'text-success' : 'text-danger')}>
                {formatCurrency(recurrence.amount)}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="occ-date">Data</Label>
                <Input id="occ-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="occ-amount">Valor</Label>
                <Input
                  id="occ-amount"
                  type="number"
                  step="0.01"
                  min="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="occ-account">Conta</Label>
              <Select value={accountId} onValueChange={setAccountId}>
                <SelectTrigger id="occ-account">
                  <SelectValue placeholder="Selecione uma conta" />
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

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="occ-description">Descrição (opcional)</Label>
                <Input
                  id="occ-description"
                  placeholder={recurrence.description}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="occ-category">Categoria</Label>
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger id="occ-category">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {categoriesOfType.map((category) => (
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
            <Button type="submit" disabled={register.isPending}>
              {register.isPending ? 'Registrando...' : 'Confirmar registro'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function RecurrenceRow({
  recurrence,
  accountName,
}: {
  recurrence: Recurrence
  accountName?: string
}) {
  const [registering, setRegistering] = useState(false)
  const isExpense = recurrence.type === 'Expense'

  return (
    <div className="flex items-center gap-3 rounded-xl px-3 py-3 transition-colors duration-150 hover:bg-surface-2/50">
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
        style={{
          backgroundColor: recurrence.categoryColor ? `${recurrence.categoryColor}22` : (isExpense ? 'var(--danger-soft)' : 'var(--success-soft)'),
          color: recurrence.categoryColor ?? (isExpense ? 'var(--danger)' : 'var(--success)'),
        }}
      >
        <Repeat className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">{recurrence.description}</p>
        <p className="mt-0.5 truncate text-xs text-muted">
          {isExpense ? 'Saída' : 'Entrada'} · {frequencyLabel[recurrence.frequency]} · dia {recurrence.dayOfMonth}
          {recurrence.categoryName ? ` · ${recurrence.categoryName}` : ''}
          {accountName ? ` · ${accountName}` : ''}
        </p>
        {recurrence.nextOccurrence && (
          <p className="mt-0.5 text-xs font-medium text-primary">
            Próxima ocorrência: {formatDate(recurrence.nextOccurrence)}
          </p>
        )}
      </div>
      {recurrence.nextOccurrence ? (
        <Button variant="outline" size="sm" onClick={() => setRegistering(true)}>
          Registrar ocorrência
        </Button>
      ) : (
        <span className="text-xs text-muted">Encerrada</span>
      )}
      <div className={cn('w-28 shrink-0 text-right font-semibold tabular-nums', isExpense ? 'text-danger' : 'text-success')}>
        {formatCurrency(recurrence.amount)}
      </div>

      {registering && (
        <RegisterOccurrenceDialog
          recurrence={recurrence}
          onOpenChange={(v) => {
            if (!v) setRegistering(false)
          }}
        />
      )}
    </div>
  )
}

export function RecurrencesPage() {
  const { data: recurrences, isLoading } = useRecurrences()
  const { data: accounts } = useAccounts()
  const [dialogOpen, setDialogOpen] = useState(false)

  const accountNameById = new Map((accounts ?? []).map((a) => [a.id, a.name]))

  return (
    <div className="space-y-8">
      <PageHeader
        title="Recorrências"
        description="Eventos que se repetem e alimentam a projeção automaticamente."
        actions={
          <Button onClick={() => setDialogOpen(true)}>
            <Plus /> Nova recorrência
          </Button>
        }
      />

      <div className="flex items-start gap-3 rounded-xl bg-surface-2 px-4 py-3 text-sm text-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted-2" />
        <div className="space-y-1">
          <p className="font-medium text-foreground">Como funciona</p>
          <p>
            A recorrência <strong>não cria transações sozinha</strong> — ela alimenta as entradas e
            saídas previstas do Dashboard automaticamente. Para registrar uma ocorrência{' '}
            <strong>de fato</strong> na conta, use o botão <strong>Registrar ocorrência</strong>: ela
            entra em Movimentações e muda o saldo real.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-14 rounded-xl" />
          ))}
        </div>
      ) : (recurrences?.length ?? 0) === 0 ? (
        <EmptyState
          icon={Repeat}
          title="Nenhuma recorrência cadastrada"
          description="Cadastre salário, aluguel e assinaturas para vê-los refletidos na projeção financeira."
          action={
            <Button onClick={() => setDialogOpen(true)}>
              <Plus /> Criar recorrência
            </Button>
          }
        />
      ) : (
        <Card>
          <CardContent className="flex flex-col gap-1 p-2">
            {recurrences!.map((recurrence) => (
              <RecurrenceRow
                key={recurrence.id}
                recurrence={recurrence}
                accountName={recurrence.accountId ? accountNameById.get(recurrence.accountId) : undefined}
              />
            ))}
          </CardContent>
        </Card>
      )}

      <NewRecurrenceDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  )
}