import { api } from '@/lib/api'
import type { InstallmentPlan } from '@/types'

export interface CreateInstallmentPlanInput {
  description: string
  totalAmount: number
  installmentsCount: number
  firstDueDate: string
  paymentAccountId: string
  creditCardId?: string
  categoryId: string
}

export interface UpdateInstallmentPlanInput extends CreateInstallmentPlanInput {}

export interface PayInstallmentPartInput {
  date: string
  accountId: string
  amount: number
}

export const installmentsApi = {
  list: () => api.get<InstallmentPlan[]>('/installments'),
  create: (data: CreateInstallmentPlanInput) => api.post<{ id: string }>('/installments', data),
  update: (id: string, data: UpdateInstallmentPlanInput) =>
    api.put<void>(`/installments/${id}`, data),
  payPart: (planId: string, partNumber: number, data: PayInstallmentPartInput) =>
    api.post<{ id: string }>(`/installments/${planId}/parts/${partNumber}/pay`, data),
}
