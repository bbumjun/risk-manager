'use client'

import { MarketIndex } from '@/lib/types'
import { formatNumber, formatPercent, getChangeColor } from '@/lib/utils'
import { TickerSkeleton } from './LoadingSkeleton'

interface IndexTickerProps {
  indices: MarketIndex[]
  isLoading: boolean
  error?: string | null
}

export function IndexTicker({ indices, isLoading, error }: IndexTickerProps) {
  if (isLoading) {
    return (
      <div className="bg-slate-900/80 backdrop-blur border-b border-slate-800 py-3 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-around gap-4">
          <TickerSkeleton />
          <TickerSkeleton />
          <TickerSkeleton />
        </div>
      </div>
    )
  }

  if (error && (!indices || indices.length === 0)) {
    return (
      <div className="bg-slate-900/80 backdrop-blur border-b border-slate-800 py-3 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <span className="text-red-400 text-sm">데이터 로딩 실패 - 새로고침 해주세요</span>
        </div>
      </div>
    )
  }

  if (!indices || indices.length === 0) {
    return null
  }

  return (
    <div className="bg-slate-900/80 backdrop-blur border-b border-slate-800 py-3 px-4 sticky top-0 z-10">
      <div className="max-w-7xl mx-auto flex items-center justify-around gap-4 flex-wrap">
        {indices.map((index, i) => {
          const changeColor = getChangeColor(index.change)
          
          return (
            <div key={index.symbol} className="flex items-center gap-3 min-w-[200px]">
              {i > 0 && <div className="hidden md:block w-px h-8 bg-slate-700"></div>}
              <div className="flex flex-col">
                <span className="text-xs text-slate-400 mb-1">{index.name}</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-lg font-bold text-white">
                    {formatNumber(index.value, 2)}
                  </span>
                  <span className={`text-sm font-medium ${changeColor}`}>
                    {index.change >= 0 ? '+' : ''}{formatNumber(index.change, 2)} ({formatPercent(index.changePercent)})
                  </span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
