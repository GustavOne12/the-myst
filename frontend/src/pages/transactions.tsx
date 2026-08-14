import { useMemo, useState } from 'react'
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Check, Plus } from 'lucide-react'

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
import { useCreateTransaction, useExecuteTransaction, useTransactions } from '@/hooks/use-transactions'
import { formatCurrency, formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Transaction, TransactionType } from '@/types'

const monthKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`

function NewTransactionDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const createTransaction = useCreateTransaction()
  const { data: accounts } = useAccounts()
  const { data: categories } = useCategories()

  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [type, setType] = useState<TransactionType>('Expense')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [status, setStatus] = useState<'Planned' | 'Executed'>('Executed')
  const [accountId, setAccountId] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [error, setError] = useState<string | null>(null)

  const categoriesOfType = (categories ?? []).filter((c) => c.type === type)

  const reset = () => {
    setDescription('')
    setAmount('')
    setType('Expense')
    setDate(new Date().toISOString().slice(0, 10))
    setStatus('Executed')
    setAccountId('')
    setCategoryId('')
    setError(null)
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!description.trim() || !amount) return
    if (!accountId) {
      setError('Selecione a conta da movimentação.')
      return
    }

    setError(null)
    try {
      await createTransaction.mutateAsync({
        description: description.trim(),
        amount: Number(amount),
        type,
        date,
        status,
        accountId: accountId,
        categoryId: categoryId || undefined,
      })
      reset()
      onOpenChange(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível criar a movimentação.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Nova movimentação</DialogTitle>
            <DialogDescription>
              Registre um fato realizado ou planeje um evento na linha do tempo. Toda movimentação pertence a uma conta.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="tx-description">Descrição</Label>
              <Input
                id="tx-description"
                placeholder="Ex.: Supermercado, Salário, Uber"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="tx-type">Tipo</Label>
                <Select value={type} onValueChange={(v) => setType(v as TransactionType)}>
                  <SelectTrigger id="tx-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Expense">Despesa</SelectItem>
                    <SelectItem value="Income">Receita</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="tx-amount">Valor</Label>
                <Input
                  id="tx-amount"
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

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="tx-date">Data</Label>
                <Input
                  id="tx-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tx-status">Situação</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as 'Planned' | 'Executed')}>
                  <SelectTrigger id="tx-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Executed">Realizado</SelectItem>
                    <SelectItem value="Planned">Planejado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="tx-account">Conta</Label>
                <Select value={accountId} onValueChange={setAccountId}>
                  <SelectTrigger id="tx-account">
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
                <Label htmlFor="tx-category">Categoria</Label>
                <Select value={categoryId} onValueChange={setCategoryId} key={type}>
                  <SelectTrigger id="tx-category">
                    <SelectValue placeholder="Sem categoria" />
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
            <Button type="submit" disabled={createTransaction.isPending}>
              {createTransaction.isPending ? 'Salvando...' : 'Salvar movimentação'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function TransactionRow({ transaction }: { transaction: Transaction }) {
  const execute = useExecuteTransaction()
  const isExpense = transaction.type === 'Expense'
  const isPlanned = transaction.status === 'Planned'
  const typeLabel = isExpense ? 'Saída' : 'Entrada'
  const statusLabel = isPlanned ? 'Planejado' : 'Realizado'
  const TypeIcon = isExpense ? ArrowDownLeft : ArrowUpRight

  return (
    <div className="group flex items-center gap-3 rounded-xl px-3 py-3 transition-colors duration-150 hover:bg-surface-2/50">
      <span
        className={cn(
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
          isExpense ? 'bg-danger-soft text-danger' : 'bg-success-soft text-success',
        )}
      >
        <TypeIcon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">{transaction.description}</p>
        <p className="mt-0.5 truncate text-xs text-muted">
          {typeLabel} · {formatDate(transaction.date)}
          {transaction.categoryName ? ` · ${transaction.categoryName}` : ''}
          {transaction.accountName ? ` · ${transaction.accountName}` : ''}
        </p>
      </div>
      {isPlanned && (
        <Button variant="outline" size="sm" onClick={() => execute.mutate(transaction.id)}>
          <Check /> Executar
        </Button>
      )}
      <div className="w-28 shrink-0 text-right">
        <span className={cn('text-sm font-semibold tabular-nums', isExpense ? 'text-danger' : 'text-success')}>
          {isExpense ? '−' : '+'} {formatCurrency(transaction.amount)}
        </span>
        <span className="mt-0.5 block text-[11px] text-muted">{statusLabel}</span>
      </div>
    </div>
  )
}

export function TransactionsPage() {
  const { data: transactions, isLoading } = useTransactions()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedMonth, setSelectedMonth] = useState(monthKey(new Date()))

  const months = useMemo(() => {
    const set = new Set<string>((transactions ?? []).map((t) => t.date.slice(0, 7)))
    set.add(monthKey(new Date()))
    return [...set].sort().reverse()
  }, [transactions])

  const filtered = (transactions ?? []).filter((t) => t.date.startsWith(selectedMonth))
  const totalIncomes = filtered.filter((t) => t.type === 'Income').reduce((s, t) => s + t.amount, 0)
  const totalExpenses = filtered.filter((t) => t.type === 'Expense').reduce((s, t) => s + t.amount, 0)

  return (
    <div className="space-y-8">
      <PageHeader
        title="Movimentações"
        description="Eventos realizados e planejados na sua linha do tempo."
        actions={
          <Button onClick={() => setDialogOpen(true)}>
            <Plus /> Nova movimentação
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-4">
        <Select value={selectedMonth} onValueChange={setSelectedMonth}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {months.map((month) => (
              <SelectItem key={month} value={month}>
                {new Date(`${month}-01T00:00:00`).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted">
            Entradas{' '}
            <strong className="tabular-nums font-semibold text-success">{formatCurrency(totalIncomes)}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted">
            Saídas{' '}
            <strong className="tabular-nums font-semibold text-danger">{formatCurrency(totalExpenses)}</strong>
          </span>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-14 rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title="Nenhuma movimentação neste mês"
          description="Registre uma movimentação manual ou crie recorrências e parcelamentos para preencher a linha do tempo."
          action={
            <Button onClick={() => setDialogOpen(true)}>
              <Plus /> Nova movimentação
            </Button>
          }
        />
      ) : (
        <Card>
          <CardContent className="flex flex-col gap-1 p-2">
            {filtered.map((transaction) => (
              <TransactionRow key={transaction.id} transaction={transaction} />
            ))}
          </CardContent>
        </Card>
      )}

      <NewTransactionDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  )
}
