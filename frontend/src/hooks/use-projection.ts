import { useQuery } from '@tanstack/react-query'

import { projectionApi } from '@/api/projection'

export const projectionKeys = {
  overview: (months: number) => ['projection', 'overview', months] as const,
  month: (month: string) => ['projection', 'month', month] as const,
  expensesByCategory: (months: number, offset: number) =>
    ['projection', 'expenses-by-category', months, offset] as const,
}

export function useProjectionOverview(months = 6) {
  return useQuery({
    queryKey: projectionKeys.overview(months),
    queryFn: () => projectionApi.overview(months),
  })
}

export function useProjectionMonth(month: string) {
  return useQuery({
    queryKey: projectionKeys.month(month),
    queryFn: () => projectionApi.month(month),
  })
}

export function useExpensesByCategory(months = 1, offset = 0) {
  return useQuery({
    queryKey: projectionKeys.expensesByCategory(months, offset),
    queryFn: () => projectionApi.expensesByCategory(months, offset),
  })
}
