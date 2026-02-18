'use client'

import { useState } from 'react'
import { Indicator } from '@/lib/types'
import { SparklineChart } from './SparklineChart'
import { RiskBadge } from './RiskBadge'
import { getRiskBorderColor, getIndicatorMeta } from '@/lib/indicators'
import { formatNumber, formatPercent, getChangeColor } from '@/lib/utils'

interface IndicatorCardProps {
  indicator: Indicator
}

export function IndicatorCard({ indicator }: IndicatorCardProps) {
  const [showTooltip, setShowTooltip] = useState(false)
  const meta = getIndicatorMeta(indicator.id)
  const borderColor = getRiskBorderColor(indicator.riskLevel)
  const changeColor = getChangeColor(indicator.change)
  
  const glowClass = {
    'border-green-500': 'glow-green',
    'border-amber-500': 'glow-amber',
    'border-red-500': 'glow-red'
  }[borderColor] || ''

  const chartColor = {
    'border-green-500': '#4ade80',
    'border-amber-500': '#f59e0b',
    'border-red-500': '#f87171'
  }[borderColor] || '#4ade80'

  const formattedValue = indicator.unit === '%' 
    ? `${formatNumber(indicator.value, 2)}%`
    : indicator.unit === 'B'
    ? `$${formatNumber(indicator.value, 0)}${indicator.unit}`
    : formatNumber(indicator.value, 2)

  const formattedChange = indicator.unit === '%'
    ? `${indicator.change >= 0 ? '+' : ''}${formatNumber(indicator.change, 2)}% (${formatPercent(indicator.changePercent)})`
    : `${indicator.change >= 0 ? '+' : ''}${formatNumber(indicator.change, 2)} (${formatPercent(indicator.changePercent)})`

  return (
    <div 
      className={`bg-slate-800/50 backdrop-blur-sm rounded-xl p-5 border-l-4 ${borderColor} ${glowClass} transition-all duration-200 hover:brightness-110 cursor-pointer`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-sm font-medium text-slate-400">{indicator.name}</h3>
            {indicator.error && (
              <span className="text-xs text-red-400" title={indicator.error}>⚠</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <p className="text-xs text-slate-500">{meta.description}</p>
            <div className="relative">
              <button
                className="text-slate-400 hover:text-white hover:border-slate-400 text-xs w-4 h-4 flex items-center justify-center rounded-full border border-slate-500 transition-colors duration-150"
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
                aria-label={`${indicator.name} 설명`}
              >
                ?
              </button>
              {showTooltip && (
                <div className="absolute left-1/2 -translate-x-1/2 top-6 z-10 w-72 p-3 bg-slate-900 border border-slate-600 rounded-lg shadow-2xl text-xs text-slate-200 leading-relaxed">
                  <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900 border-l border-t border-slate-600 rotate-45"></div>
                  {meta.tooltip}
                </div>
              )}
            </div>
          </div>
        </div>
        <RiskBadge level={indicator.riskLevel} />
      </div>

      <div className="mb-4">
        <div className="text-3xl font-bold text-white mb-1">
          {formattedValue}
        </div>
        <div className={`text-sm font-medium ${changeColor}`}>
          {formattedChange}
        </div>
      </div>

      <div className="mb-3">
        <SparklineChart 
          data={indicator.sparklineData} 
          color={chartColor}
          height={60}
        />
      </div>

      {indicator.id === 'marginDebt' && (
        <div className="mt-2">
          <span className="text-xs text-slate-500 bg-slate-900/50 px-2 py-1 rounded">
            분기별 데이터
          </span>
        </div>
      )}
    </div>
  )
}
