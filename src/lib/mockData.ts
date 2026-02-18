import { Indicator, MarketIndex, SparklineDataPoint } from './types'
import { getRiskLevel } from './indicators'
import { calculateChange } from './calculations'

export function generateMockSparkline(
  baseValue: number,
  volatility: number,
  days: number = 22
): SparklineDataPoint[] {
  const data: SparklineDataPoint[] = []
  const today = new Date()
  let currentValue = baseValue * (1 - volatility * 0.5)

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    
    const randomChange = (Math.random() - 0.5) * 2 * volatility * baseValue
    currentValue = Math.max(0, currentValue + randomChange)
    
    data.push({
      date: date.toISOString().split('T')[0],
      value: Number(currentValue.toFixed(2))
    })
  }

  return data
}

export function generateMockIndicators(): Indicator[] {
  const timestamp = new Date().toISOString()

  const vixValue = 18.5
  const vixPrevious = 17.2
  const vixChange = calculateChange(vixValue, vixPrevious)

  const putCallValue = 0.92
  const putCallPrevious = 0.88
  const putCallChange = calculateChange(putCallValue, putCallPrevious)

  const drawdownValue = -3.2
  const drawdownPrevious = -2.8
  const drawdownChange = calculateChange(drawdownValue, drawdownPrevious)

  const rsiValue = 62
  const rsiPrevious = 58
  const rsiChange = calculateChange(rsiValue, rsiPrevious)

  const marginDebtValue = 850
  const marginDebtPrevious = 830
  const marginDebtChange = calculateChange(marginDebtValue, marginDebtPrevious)

  const highYieldSpreadValue = 3.8
  const highYieldSpreadPrevious = 3.5
  const highYieldSpreadChange = calculateChange(highYieldSpreadValue, highYieldSpreadPrevious)

  return [
    {
      id: 'vix',
      name: 'VIX',
      value: vixValue,
      previousValue: vixPrevious,
      change: vixChange.change,
      changePercent: vixChange.changePercent,
      riskLevel: getRiskLevel('vix', vixValue),
      sparklineData: generateMockSparkline(18, 0.15, 22),
      timestamp,
      unit: ''
    },
    {
      id: 'putCallRatio',
      name: 'Put/Call Ratio',
      value: putCallValue,
      previousValue: putCallPrevious,
      change: putCallChange.change,
      changePercent: putCallChange.changePercent,
      riskLevel: getRiskLevel('putCallRatio', putCallValue),
      sparklineData: generateMockSparkline(0.9, 0.1, 22),
      timestamp,
      unit: ''
    },
    {
      id: 'drawdown',
      name: 'Drawdown',
      value: drawdownValue,
      previousValue: drawdownPrevious,
      change: drawdownChange.change,
      changePercent: drawdownChange.changePercent,
      riskLevel: getRiskLevel('drawdown', drawdownValue),
      sparklineData: generateMockSparkline(-3, 0.3, 22),
      timestamp,
      unit: '%'
    },
    {
      id: 'rsi',
      name: 'RSI',
      value: rsiValue,
      previousValue: rsiPrevious,
      change: rsiChange.change,
      changePercent: rsiChange.changePercent,
      riskLevel: getRiskLevel('rsi', rsiValue),
      sparklineData: generateMockSparkline(60, 0.15, 22),
      timestamp,
      unit: ''
    },
    {
      id: 'marginDebt',
      name: 'Margin Debt',
      value: marginDebtValue,
      previousValue: marginDebtPrevious,
      change: marginDebtChange.change,
      changePercent: marginDebtChange.changePercent,
      riskLevel: getRiskLevel('marginDebt', marginDebtValue),
      sparklineData: generateMockSparkline(840, 0.05, 22),
      timestamp,
      unit: 'B'
    },
    {
      id: 'highYieldSpread',
      name: 'High Yield Spread',
      value: highYieldSpreadValue,
      previousValue: highYieldSpreadPrevious,
      change: highYieldSpreadChange.change,
      changePercent: highYieldSpreadChange.changePercent,
      riskLevel: getRiskLevel('highYieldSpread', highYieldSpreadValue),
      sparklineData: generateMockSparkline(3.7, 0.1, 22),
      timestamp,
      unit: '%'
    }
  ]
}

export function generateMockIndices(): MarketIndex[] {
  const timestamp = new Date().toISOString()

  return [
    {
      symbol: '^GSPC',
      name: 'S&P 500',
      value: 5825.32,
      change: 45.23,
      changePercent: 0.78,
      timestamp
    },
    {
      symbol: '^IXIC',
      name: 'NASDAQ',
      value: 18456.78,
      change: -108.45,
      changePercent: -0.58,
      timestamp
    },
    {
      symbol: '^DJI',
      name: 'Dow Jones',
      value: 43289.67,
      change: 234.56,
      changePercent: 0.54,
      timestamp
    }
  ]
}
