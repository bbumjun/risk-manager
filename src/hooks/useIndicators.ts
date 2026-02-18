'use client'

import useSWR from 'swr'
import { ApiResponse, Indicator } from '@/lib/types'

export function useIndicators() {
  const { data, error, isLoading, isValidating, mutate } = useSWR<ApiResponse<Indicator[]>>('/api/indicators')

  return {
    indicators: data?.data,
    error,
    isLoading,
    isValidating,
    isMock: data?.isMock,
    mutate
  }
}
