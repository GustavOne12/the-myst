import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { transactionsApi, type CreateTransactionInput } from '@/api/transactions'

export const transactionKeys = {
  all: ['transactions'] as const,
}

export function useTransactions(from?: string, to?: string) {
  return useQuery({
    queryKey: [...transactionKeys.all, from ?? '', to ?? ''],
    queryFn: () => transactionsApi.list(from, to),
  })
}

export function useCreateTransaction() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateTransactionInput) => transactionsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: transactionKeys.all })
      queryClient.invalidateQueries({ queryKey: ['projection'] })
    },
  })
}

export function useExecuteTransaction() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => transactionsApi.execute(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: transactionKeys.all })
      queryClient.invalidateQueries({ queryKey: ['projection'] })
      queryClient.invalidateQueries({ queryKey: ['installments'] })
    },
  })
}
