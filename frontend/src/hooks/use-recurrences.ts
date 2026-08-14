import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  recurrencesApi,
  type CreateRecurrenceInput,
  type RegisterRecurrenceInput,
} from '@/api/recurrences'

export const recurrenceKeys = {
  all: ['recurrences'] as const,
}

export function useRecurrences() {
  return useQuery({
    queryKey: recurrenceKeys.all,
    queryFn: recurrencesApi.list,
  })
}

export function useCreateRecurrence() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateRecurrenceInput) => recurrencesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: recurrenceKeys.all })
      queryClient.invalidateQueries({ queryKey: ['projection'] })
    },
  })
}

export function useRegisterRecurrence() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: RegisterRecurrenceInput }) =>
      recurrencesApi.register(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: recurrenceKeys.all })
      queryClient.invalidateQueries({ queryKey: ['transactions'] })
      queryClient.invalidateQueries({ queryKey: ['projection'] })
      queryClient.invalidateQueries({ queryKey: ['accounts'] })
    },
  })
}
