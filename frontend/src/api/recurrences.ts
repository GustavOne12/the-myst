import { api } from '@/lib/api'
import type { Recurrence, RecurrenceFrequency, TransactionType } from '@/types'

export interface CreateRecurrenceInput {
  description: string
  amount: number
  type: TransactionType
  frequency: RecurrenceFrequency
  interval: number
  dayOfMonth: number
  startDate: string
  endDate?: string
  accountId: string
  categoryId: string
}

export interface RegisterRecurrenceInput {
  date: string
  accountId: string
  amount: number
  description?: string
  categoryId?: string
}

export const recurrencesApi = {
  list: () => api.get<Recurrence[]>('/recurrences'),
  create: (data: CreateRecurrenceInput) => api.post<{ id: string }>('/recurrences', data),
  register: (id: string, data: RegisterRecurrenceInput) =>
    api.post<{ id: string }>(`/recurrences/${id}/register`, data),
}
