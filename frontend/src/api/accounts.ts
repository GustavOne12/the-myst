import { api } from '@/lib/api'
import type { Account } from '@/types'

export interface CreateAccountInput {
  name: string
  type: string
}

export const accountsApi = {
  list: () => api.get<Account[]>('/accounts'),
  create: (data: CreateAccountInput) => api.post<Account>('/accounts', data),
  update: (id: string, data: CreateAccountInput) =>
    api.put<Account>(`/accounts/${id}`, data),
  adjustBalance: (id: string, data: { newBalance: number }) =>
    api.post<{ id: string }>(`/accounts/${id}/adjust-balance`, data),
  archive: (id: string) => api.delete<void>(`/accounts/${id}`),
}
