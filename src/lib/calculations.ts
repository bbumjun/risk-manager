export function calculateRSI(closingPrices: number[], period: number = 14): number {
  if (closingPrices.length < period + 1) {
    throw new Error(`Need at least ${period + 1} prices to calculate RSI`)
  }

  const changes: number[] = []
  for (let i = 1; i < closingPrices.length; i++) {
    changes.push(closingPrices[i] - closingPrices[i - 1])
  }

  const gains = changes.map(change => change > 0 ? change : 0)
  const losses = changes.map(change => change < 0 ? Math.abs(change) : 0)

  let avgGain = gains.slice(0, period).reduce((sum, gain) => sum + gain, 0) / period
  let avgLoss = losses.slice(0, period).reduce((sum, loss) => sum + loss, 0) / period

  for (let i = period; i < changes.length; i++) {
    avgGain = (avgGain * (period - 1) + gains[i]) / period
    avgLoss = (avgLoss * (period - 1) + losses[i]) / period
  }

  if (avgLoss === 0) {
    return 100
  }

  const rs = avgGain / avgLoss
  const rsi = 100 - (100 / (1 + rs))

  return rsi
}

export function calculateDrawdown(currentPrice: number, high52Week: number): number {
  if (high52Week === 0) {
    throw new Error('52-week high cannot be zero')
  }
  
  const drawdown = ((currentPrice - high52Week) / high52Week) * 100
  return drawdown
}

export function calculateChange(current: number, previous: number): { change: number; changePercent: number } {
  const change = current - previous
  const changePercent = previous !== 0 ? (change / previous) * 100 : 0
  
  return {
    change,
    changePercent
  }
}
