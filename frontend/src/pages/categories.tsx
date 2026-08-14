import { useState } from 'react'
import { Plus, Tags } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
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
import { useCategories, useCreateCategory } from '@/hooks/use-categories'
import { cn } from '@/lib/utils'
import type { TransactionType } from '@/types'

const categoryColors = [
  '#14b8a6',
  '#0ea5e9',
  '#6366f1',
  '#a855f7',
  '#ec4899',
  '#f43f5e',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#64748b',
]

function colorName(hex: string): string {
  const map: Record<string, string> = {
    '#14b8a6': 'Teal',
    '#0ea5e9': 'Azul',
    '#6366f1': 'Índigo',
    '#a855f7': 'Roxo',
    '#ec4899': 'Rosa',
    '#f43f5e': 'Vermelho',
    '#f97316': 'Laranja',
    '#eab308': 'Amarelo',
    '#22c55e': 'Verde',
    '#64748b': 'Cinza',
  }
  return map[hex] ?? hex
}

function NewCategoryDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const createCategory = useCreateCategory()

  const [name, setName] = useState('')
  const [type, setType] = useState<TransactionType>('Expense')
  const [color, setColor] = useState('#14b8a6')
  const [error, setError] = useState<string | null>(null)

  const reset = () => {
    setName('')
    setType('Expense')
    setColor('#14b8a6')
    setError(null)
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!name.trim()) return

    setError(null)
    try {
      await createCategory.mutateAsync({ name: name.trim(), type, color })
      reset()
      onOpenChange(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível criar a categoria.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Nova categoria</DialogTitle>
            <DialogDescription>
              Organize suas receitas e despesas para alimentar os relatórios e a projeção.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="category-name">Nome</Label>
              <Input
                id="category-name"
                placeholder="Ex.: Alimentação, Salário, Moradia"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category-type">Tipo</Label>
              <Select value={type} onValueChange={(v) => setType(v as TransactionType)}>
                <SelectTrigger id="category-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Expense">Despesa</SelectItem>
                  <SelectItem value="Income">Receita</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Cor</Label>
              <div className="flex flex-wrap gap-2">
                {categoryColors.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    title={colorName(hex)}
                    aria-label={`Usar cor ${colorName(hex)}`}
                    onClick={() => setColor(hex)}
                    className={cn(
                      'h-8 w-8 rounded-full border-2 border-transparent transition-transform hover:scale-110',
                      color === hex && 'ring-2 ring-foreground ring-offset-2 ring-offset-background',
                    )}
                    style={{ backgroundColor: hex }}
                  />
                ))}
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
            <Button type="submit" disabled={createCategory.isPending}>
              {createCategory.isPending ? 'Salvando...' : 'Criar categoria'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function CategoriesPage() {
  const { data: categories, isLoading } = useCategories()
  const [dialogOpen, setDialogOpen] = useState(false)

  const incomes = (categories ?? []).filter((c) => c.type === 'Income')
  const expenses = (categories ?? []).filter((c) => c.type === 'Expense')

  return (
    <div className="space-y-8">
      <PageHeader
        title="Categorias"
        description="Organize suas receitas e despesas para alimentar relatórios e projeções."
        actions={
          <Button onClick={() => setDialogOpen(true)}>
            <Plus /> Nova categoria
          </Button>
        }
      />

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : (categories?.length ?? 0) === 0 ? (
        <EmptyState
          icon={Tags}
          title="Nenhuma categoria cadastrada"
          description="Crie categorias de receita e despesa para organizar suas movimentações."
          action={
            <Button onClick={() => setDialogOpen(true)}>
              <Plus /> Criar categoria
            </Button>
          }
        />
      ) : (
        <div className="space-y-6">
          <section>
            <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-muted">Receitas</h2>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {incomes.length === 0 ? (
                <p className="text-sm text-muted">Nenhuma categoria de receita ainda.</p>
              ) : (
                incomes.map((category) => <CategoryCard key={category.id} {...category} />)
              )}
            </div>
          </section>

          <section>
            <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-muted">Despesas</h2>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {expenses.length === 0 ? (
                <p className="text-sm text-muted">Nenhuma categoria de despesa ainda.</p>
              ) : (
                expenses.map((category) => <CategoryCard key={category.id} {...category} />)
              )}
            </div>
          </section>
        </div>
      )}

      <NewCategoryDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  )
}

function CategoryCard({ name, color }: { name: string; color: string }) {
  return (
    <Card className="transition-shadow hover:shadow-card-hover">
      <CardContent className="flex items-center gap-3 p-4">
        <span className="h-8 w-8 shrink-0 rounded-full" style={{ backgroundColor: color }} />
        <p className="text-sm font-medium">{name}</p>
      </CardContent>
    </Card>
  )
}
