import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  installmentsApi,
  type CreateInstallmentPlanInput,
  type PayInstallmentPartInput,
  type UpdateInstallmentPlanInput,
} from '@/api/installments'

export const installmentKeys = {
  all: ['installments'] as const,
}

export function useInstallments() {
  return useQuery({
    queryKey: installmentKeys.all,
    queryFn: installmentsApi.list,
  })
}

export function useCreateInstallmentPlan() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateInstallmentPlanInput) => installmentsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: installmentKeys.all })
      queryClient.invalidateQueries({ queryKey: ['projection'] })
      queryClient.invalidateQueries({ queryKey: ['transactions'] })
    },
  })
}

export function useUpdateInstallmentPlan() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateInstallmentPlanInput }) =>
      installmentsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: installmentKeys.all })
      queryClient.invalidateQueries({ queryKey: ['projection'] })
      queryClient.invalidateQueries({ queryKey: ['transactions'] })
    },
  })
}

export function usePayInstallmentPart() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      planId,
      partNumber,
      data,
    }: {
      planId: string
      partNumber: number
      data: PayInstallmentPartInput
    }) => installmentsApi.payPart(planId, partNumber, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: installmentKeys.all })
      queryClient.invalidateQueries({ queryKey: ['projection'] })
      queryClient.invalidateQueries({ queryKey: ['transactions'] })
      queryClient.invalidateQueries({ queryKey: ['accounts'] })
    },
  })
}
