export type RiskLevel = 'low' | 'medium' | 'high'

export interface SparklineDataPoint {
  date: string
  value: number
}

export interface Indicator {
  id: string
  name: string
  value: number
  previousValue: number
  change: number
  changePercent: number
  riskLevel: RiskLevel
  sparklineData: SparklineDataPoint[]
  timestamp: string
  unit: string
  error?: string
}

export interface MarketIndex {
  symbol: string
  name: string
  value: number
  change: number
  changePercent: number
  timestamp: string
}

export interface IndicatorThreshold {
  low: { min: number; max: number }
  medium: { min: number; max: number }
  high: { min: number; max: number }
}

export interface IndicatorMeta {
  id: string
  name: string
  description: string
  tooltip: string
  unit: string
  thresholds: IndicatorThreshold
  invertedRisk?: boolean
}

export interface ApiResponse<T> {
  data: T
  timestamp: string
  isMock: boolean
  errors?: string[]
}
