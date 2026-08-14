import { api } from '@/lib/api'
import type { CategoryExpense, ProjectionMonth, ProjectionOverview } from '@/types'

export const projectionApi = {
  overview: (months = 6) => api.get<ProjectionOverview>(`/projection/overview?months=${months}`),
  month: (month: string) => api.get<ProjectionMonth>(`/projection/month?month=${month}`),
  expensesByCategory: (months = 1, offset = 0) =>
    api.get<CategoryExpense[]>(
      `/projection/expenses-by-category?months=${months}&offset=${offset}`,
    ),
}
