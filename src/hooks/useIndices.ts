'use client'

import useSWR from 'swr'
import { ApiResponse, MarketIndex } from '@/lib/types'

export function useIndices() {
  const { data, error, isLoading, isValidating, mutate } = useSWR<ApiResponse<MarketIndex[]>>('/api/indices')

  return {
    indices: data?.data,
    error,
    isLoading,
    isValidating,
    isMock: data?.isMock,
    mutate
  }
}
