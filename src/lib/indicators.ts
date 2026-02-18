import { IndicatorMeta, RiskLevel } from './types'

export const INDICATOR_METADATA: Record<string, IndicatorMeta> = {
  vix: {
    id: 'vix',
    name: 'VIX',
    description: 'S&P 500 Volatility Index',
    tooltip: 'S&P 500 옵션의 내재 변동성을 측정하는 공포지수입니다. 시장 참여자들이 예상하는 향후 30일간의 변동성을 나타내며, 급등 시 시장 불안을 의미합니다. 15 미만은 안정, 20 이상은 불안 신호입니다.',
    unit: '',
    thresholds: {
      low: { min: 0, max: 15 },
      medium: { min: 15, max: 20 },
      high: { min: 20, max: 100 }
    }
  },
  putCallRatio: {
    id: 'putCallRatio',
    name: 'Put/Call Ratio',
    description: 'VIX/VIX3M Ratio (Market Sentiment Proxy)',
    tooltip: 'VIX와 VIX3M의 비율로 단기 대비 중기 변동성 기대를 측정합니다. 0.85 미만은 시장 과열(단기 변동성이 낮음), 1.0 이상은 안정적 심리를 나타냅니다. 투자자들의 공포와 탐욕을 파악하는 지표입니다.',
    unit: '',
    thresholds: {
      low: { min: 1.0, max: 2.0 },
      medium: { min: 0.85, max: 1.0 },
      high: { min: 0, max: 0.85 }
    },
    invertedRisk: true
  },
  drawdown: {
    id: 'drawdown',
    name: 'Drawdown',
    description: '52-Week High Drawdown',
    tooltip: '52주 최고점 대비 현재 가격의 하락폭을 나타냅니다. -5% 이내는 건강한 상승장, -5%~-10%는 일반적 조정, -10% 이상은 공식 조정장을 의미합니다. 시장의 전반적인 건강도를 측정하는 핵심 지표입니다.',
    unit: '%',
    thresholds: {
      low: { min: -5, max: 0 },
      medium: { min: -10, max: -5 },
      high: { min: -100, max: -10 }
    }
  },
  rsi: {
    id: 'rsi',
    name: 'RSI',
    description: 'Relative Strength Index',
    tooltip: '상대강도지수로 가격의 과매수/과매도 상태를 0-100 범위로 측정합니다. 70 이상은 과매수(조정 가능성), 50-70은 정상 상승, 30 미만은 과매도(반등 가능성)를 나타냅니다. 모멘텀 전환을 예측하는 데 유용합니다.',
    unit: '',
    thresholds: {
      low: { min: 0, max: 50 },
      medium: { min: 50, max: 70 },
      high: { min: 70, max: 100 }
    }
  },
  marginDebt: {
    id: 'marginDebt',
    name: 'Margin Debt',
    description: 'Investor Margin Debt',
    tooltip: '투자자들이 빌려서 투자한 신용잔고 총액입니다. 급증 시 레버리지 과다로 조정 시 청산 폭포 위험이 있으며, 사상 최고치는 시장 과열 신호입니다. FINRA에서 월별로 발표하는 시장 리스크의 선행지표입니다.',
    unit: 'B',
    thresholds: {
      low: { min: 0, max: 700 },
      medium: { min: 700, max: 900 },
      high: { min: 900, max: 10000 }
    }
  },
  highYieldSpread: {
    id: 'highYieldSpread',
    name: 'High Yield Spread',
    description: 'Junk Bond Spread',
    tooltip: '정크본드와 국채 금리의 차이로 신용 리스크 민감도를 측정합니다. 3% 미만은 리스크 무시(위험), 5% 이상은 리스크 회피 시작을 의미합니다. 정크본드 투자자들은 주식보다 먼저 반응하는 "똑똑한 돈"으로 알려져 있습니다.',
    unit: '%',
    thresholds: {
      low: { min: 5, max: 20 },
      medium: { min: 3, max: 5 },
      high: { min: 0, max: 3 }
    },
    invertedRisk: true
  }
}

export function getIndicatorMeta(id: string): IndicatorMeta {
  const meta = INDICATOR_METADATA[id]
  if (!meta) {
    throw new Error(`Unknown indicator: ${id}`)
  }
  return meta
}

export function getRiskLevel(indicatorId: string, value: number): RiskLevel {
  const meta = getIndicatorMeta(indicatorId)
  const { thresholds, invertedRisk } = meta

  if (invertedRisk) {
    if (value >= thresholds.low.min && value <= thresholds.low.max) {
      return 'low'
    }
    if (value >= thresholds.medium.min && value <= thresholds.medium.max) {
      return 'medium'
    }
    return 'high'
  }

  if (value >= thresholds.high.min && value <= thresholds.high.max) {
    return 'high'
  }
  if (value >= thresholds.medium.min && value <= thresholds.medium.max) {
    return 'medium'
  }
  return 'low'
}

export function getRiskBorderColor(level: RiskLevel): string {
  switch (level) {
    case 'low':
      return 'border-green-500'
    case 'medium':
      return 'border-amber-500'
    case 'high':
      return 'border-red-500'
    default:
      return 'border-gray-500'
  }
}
