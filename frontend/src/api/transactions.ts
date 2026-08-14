import { api } from '@/lib/api'
import type { Transaction, TransactionType } from '@/types'

export interface CreateTransactionInput {
  description: string
  amount: number
  type: TransactionType
  date: string
  status: 'Planned' | 'Executed'
  accountId: string
  categoryId?: string
  notes?: string
}

export const transactionsApi = {
  list: (from?: string, to?: string) => {
    const params = new URLSearchParams()
    if (from) params.set('from', from)
    if (to) params.set('to', to)
    const query = params.toString()
    return api.get<Transaction[]>(`/transactions${query ? `?${query}` : ''}`)
  },
  create: (data: CreateTransactionInput) => api.post<{ id: string }>('/transactions', data),
  execute: (id: string) => api.post<{ id: string }>(`/transactions/${id}/execute`, {}),
}
