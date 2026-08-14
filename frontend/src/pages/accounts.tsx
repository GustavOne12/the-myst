import { useState } from 'react'
import { CircleDollarSign, Pencil, Plus, Wallet } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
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
import {
  useAccounts,
  useAdjustAccountBalance,
  useCreateAccount,
  useUpdateAccount,
} from '@/hooks/use-accounts'
import { formatCurrency } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Account, AccountType } from '@/types'

const accountTypeLabel: Record<AccountType, string> = {
  Checking: 'Conta corrente',
  Savings: 'Poupança',
  Cash: 'Carteira',
  Investment: 'Investimento',
}

function NewAccountDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const createAccount = useCreateAccount()

  const [name, setName] = useState('')
  const [type, setType] = useState<AccountType>('Checking')
  const [error, setError] = useState<string | null>(null)

  const reset = () => {
    setName('')
    setType('Checking')
    setError(null)
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!name.trim()) return

    setError(null)
    try {
      await createAccount.mutateAsync({ name: name.trim(), type })
      reset()
      onOpenChange(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível criar a conta.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Nova conta</DialogTitle>
            <DialogDescription>
              A conta começa zerada. Para adicionar ou retirar dinheiro, registre uma movimentação com a justificativa.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="account-name">Nome</Label>
              <Input
                id="account-name"
                placeholder="Ex.: Nubank, Carteira, Poupança"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="account-type">Tipo</Label>
              <Select value={type} onValueChange={(v) => setType(v as AccountType)}>
                <SelectTrigger id="account-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(accountTypeLabel).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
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
            <Button type="submit" disabled={createAccount.isPending}>
              {createAccount.isPending ? 'Salvando...' : 'Criar conta'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function EditAccountDialog({
  account,
  open,
  onOpenChange,
}: {
  account: Account
  open: boolean
  onOpenChange: (v: boolean) => void
}) {
  const updateAccount = useUpdateAccount()

  const [name, setName] = useState(account.name)
  const [type, setType] = useState<AccountType>(account.type)
  const [error, setError] = useState<string | null>(null)

  const reset = () => {
    setName(account.name)
    setType(account.type)
    setError(null)
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!name.trim()) return

    setError(null)
    try {
      await updateAccount.mutateAsync({ id: account.id, data: { name: name.trim(), type } })
      reset()
      onOpenChange(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível salvar a conta.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Editar conta</DialogTitle>
            <DialogDescription>Altere o nome e o tipo da conta. O saldo não muda.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-account-name">Nome</Label>
              <Input
                id="edit-account-name"
                placeholder="Ex.: Nubank, Carteira, Poupança"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-account-type">Tipo</Label>
              <Select value={type} onValueChange={(v) => setType(v as AccountType)}>
                <SelectTrigger id="edit-account-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(accountTypeLabel).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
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
            <Button type="submit" disabled={updateAccount.isPending}>
              {updateAccount.isPending ? 'Salvando...' : 'Salvar alterações'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function AdjustBalanceDialog({
  account,
  open,
  onOpenChange,
}: {
  account: Account
  open: boolean
  onOpenChange: (v: boolean) => void
}) {
  const adjustBalance = useAdjustAccountBalance()
  const [newBalance, setNewBalance] = useState('')
  const [step, setStep] = useState<'edit' | 'confirm'>('edit')
  const [error, setError] = useState<string | null>(null)

  const reset = () => {
    setNewBalance('')
    setStep('edit')
    setError(null)
  }

  const current = account.currentBalance
  const difference = Number(newBalance || 0) - current

  const handleContinue = (event: React.FormEvent) => {
    event.preventDefault()
    if (newBalance === '' || Number.isNaN(Number(newBalance))) return
    setError(null)
    setStep('confirm')
  }

  const handleConfirm = async () => {
    setError(null)
    try {
      await adjustBalance.mutateAsync({ id: account.id, newBalance: Number(newBalance) })
      reset()
      onOpenChange(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível ajustar o saldo.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        {step === 'edit' ? (
          <form onSubmit={handleContinue}>
            <DialogHeader>
              <DialogTitle>Ajustar saldo</DialogTitle>
              <DialogDescription>
                Você está corrigindo o saldo de <strong>{account.name}</strong>. Isso vai registrar uma
                movimentação que altera o saldo real da conta.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="flex items-center justify-between rounded-lg bg-surface-2 px-3 py-2 text-sm">
                <span className="text-muted">Saldo atual</span>
                <span className="font-semibold tabular-nums">{formatCurrency(current)}</span>
              </div>

              <div className="space-y-2">
                <Label htmlFor="adjust-balance-new">Novo saldo</Label>
                <Input
                  id="adjust-balance-new"
                  type="number"
                  step="0.01"
                  placeholder="0,00"
                  value={newBalance}
                  onChange={(e) => setNewBalance(e.target.value)}
                  required
                />
              </div>

              {newBalance !== '' && Number.isFinite(difference) && difference !== 0 && (
                <div className="rounded-lg bg-surface-2 px-3 py-2 text-sm">
                  <p className="text-muted">Diferença a registrar</p>
                  <p
                    className={cn(
                      'font-semibold tabular-nums',
                      difference > 0 ? 'text-success' : 'text-danger',
                    )}
                  >
                    {difference > 0 ? '+' : '−'} {formatCurrency(Math.abs(difference))}
                  </p>
                </div>
              )}

              {difference === 0 && (
                <p className="rounded-lg bg-warning-soft px-3 py-2 text-sm text-warning">
                  O novo saldo é igual ao atual. Não há o que ajustar.
                </p>
              )}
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
              <Button type="submit" disabled={!newBalance || difference === 0}>
                Continuar
              </Button>
            </DialogFooter>
          </form>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Confirmar ajuste</DialogTitle>
              <DialogDescription>
                Uma movimentação será registrada para refletir a diferença.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 rounded-xl border border-border p-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted">Conta</span>
                <span className="font-medium">{account.name}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted">Saldo atual</span>
                <span className="font-medium tabular-nums">{formatCurrency(current)}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted">Novo saldo</span>
                <span className="font-semibold tabular-nums">{formatCurrency(Number(newBalance))}</span>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-border pt-3">
                <span className="text-muted">Movimentação</span>
                <span
                  className={cn(
                    'font-semibold tabular-nums',
                    difference > 0 ? 'text-success' : 'text-danger',
                  )}
                >
                  {difference > 0 ? '+' : '−'} {formatCurrency(Math.abs(difference))}
                </span>
              </div>
              <p className="text-xs text-muted">
                A movimentação aparecerá em Movimentações com a origem "Ajuste de saldo".
              </p>
            </div>

            <DialogFooter>
              {error && (
                <p className="mb-3 w-full rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
                  {error}
                </p>
              )}
              <Button type="button" variant="ghost" onClick={() => setStep('edit')}>
                Voltar
              </Button>
              <Button type="button" onClick={handleConfirm} disabled={adjustBalance.isPending}>
                {adjustBalance.isPending ? 'Salvando...' : 'Confirmar ajuste'}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

export function AccountsPage() {
  const { data: accounts, isLoading } = useAccounts()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Account | null>(null)
  const [adjusting, setAdjusting] = useState<Account | null>(null)

  const totalBalance = (accounts ?? []).reduce((sum, a) => sum + a.currentBalance, 0)

  return (
    <div className="space-y-8">
      <PageHeader
        title="Contas"
        description="Seu saldo real hoje em cada conta, calculado pela linha do tempo."
        actions={
          <Button onClick={() => setDialogOpen(true)}>
            <Plus /> Nova conta
          </Button>
        }
      />

      <section className="space-y-2">
        <p className="text-sm text-muted">Saldo total hoje</p>
        <p className={cn('text-3xl font-semibold tracking-tight tabular-nums', isLoading ? '' : totalBalance < 0 ? 'text-danger' : 'text-success')}>
          {isLoading ? '—' : formatCurrency(totalBalance)}
        </p>
        {!isLoading && (
          <p className="text-sm text-muted">
            {(accounts?.length ?? 0) === 1 ? '1 conta' : `${accounts?.length ?? 0} contas`}
          </p>
        )}
      </section>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-40 rounded-xl" />
          ))}
        </div>
      ) : (accounts?.length ?? 0) === 0 ? (
        <EmptyState
          icon={Wallet}
          title="Nenhuma conta cadastrada"
          description="Cadastre sua primeira conta para começar a acompanhar seu dinheiro."
          action={
            <Button onClick={() => setDialogOpen(true)}>
              <Plus /> Cadastrar conta
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {accounts!.map((account) => (
            <Card key={account.id} className="transition-shadow hover:shadow-card-hover">
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <div className="min-w-0">
                  <CardTitle className="truncate text-base">{account.name}</CardTitle>
                  <CardDescription>{accountTypeLabel[account.type]}</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p
                  className={cn(
                    'text-xl font-semibold tracking-tight tabular-nums',
                    account.currentBalance < 0 ? 'text-danger' : 'text-success',
                  )}
                >
                  {formatCurrency(account.currentBalance)}
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setEditing(account)}>
                    <Pencil /> Editar
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setAdjusting(account)}>
                    <CircleDollarSign /> Ajustar saldo
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <NewAccountDialog open={dialogOpen} onOpenChange={setDialogOpen} />
      {editing && (
        <EditAccountDialog
          key={editing.id}
          account={editing}
          open={true}
          onOpenChange={(v) => {
            if (!v) setEditing(null)
          }}
        />
      )}
      {adjusting && (
        <AdjustBalanceDialog
          key={adjusting.id}
          account={adjusting}
          open={true}
          onOpenChange={(v) => {
            if (!v) setAdjusting(null)
          }}
        />
      )}
    </div>
  )
}
