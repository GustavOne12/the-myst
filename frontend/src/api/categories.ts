import { api } from '@/lib/api'
import type { Category, TransactionType } from '@/types'

export interface CreateCategoryInput {
  name: string
  type: TransactionType
  color: string
  icon?: string
}

export const categoriesApi = {
  list: () => api.get<Category[]>('/categories'),
  byType: (type: TransactionType) => api.get<Category[]>(`/categories/type/${type}`),
  create: (data: CreateCategoryInput) => api.post<Category>('/categories', data),
}
