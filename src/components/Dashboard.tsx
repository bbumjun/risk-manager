'use client'

import { useIndicators } from '@/hooks/useIndicators'
import { useIndices } from '@/hooks/useIndices'
import { useMarketStatus } from '@/hooks/useMarketStatus'
import { IndicatorCard } from './IndicatorCard'
import { IndexTicker } from './IndexTicker'
import { CardSkeleton } from './LoadingSkeleton'

export function Dashboard() {
  const { indicators, isLoading: indicatorsLoading, isValidating: indicatorsValidating, isMock: indicatorsMock } = useIndicators()
  const { indices, isLoading: indicesLoading, error: indicesError, isMock: indicesMock } = useIndices()
  const { isOpen, statusText } = useMarketStatus()

  const lastUpdated = new Date().toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })

  const isMockMode = indicatorsMock || indicesMock

  return (
    <div className="min-h-screen bg-slate-950">
      <IndexTicker 
        indices={indices || []} 
        isLoading={indicesLoading} 
        error={indicesError ? 'Error loading indices' : null}
      />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white mb-2">Financial Risk Monitor</h1>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isOpen ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className={`text-sm ${isOpen ? 'text-green-400' : 'text-red-400'}`}>
                  {statusText}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-400">
              <span>마지막 업데이트: {lastUpdated}</span>
              {indicatorsValidating && (
                <svg className="animate-spin h-4 w-4 text-slate-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              )}
            </div>
          </div>
        </div>

        {isMockMode && (
          <div className="mb-6 bg-amber-500/10 border border-amber-500/20 rounded-lg px-4 py-3 flex items-center justify-center gap-3 text-center">
            <span className="text-amber-500 text-sm">⚠</span>
            <p className="text-sm text-amber-300/80">
              <span className="text-amber-400 font-medium">모의 데이터 모드</span>
              {' — '}
              <code className="bg-slate-900/50 px-1.5 py-0.5 rounded text-xs">FRED_API_KEY</code>를 환경 변수에 추가하면 실시간 데이터를 확인할 수 있습니다.
            </p>
          </div>
        )}

        {indicatorsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : indicators && indicators.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fadeIn">
            {indicators.map(indicator => (
              <IndicatorCard key={indicator.id} indicator={indicator} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-slate-400">데이터를 불러올 수 없습니다.</p>
          </div>
        )}
      </div>
    </div>
  )
}
