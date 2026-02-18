import { NextResponse } from 'next/server'
import { Indicator, ApiResponse } from '@/lib/types'
import { getVIXData, getVIX3MData, getQuote, get52WeekHigh, getHistoricalData } from '@/lib/yahooFinance'
import { getMarginDebt, getHighYieldSpread } from '@/lib/fredApi'
import { calculateRSI, calculateDrawdown, calculateChange } from '@/lib/calculations'
import { getRiskLevel, getIndicatorMeta } from '@/lib/indicators'
import { generateMockIndicators } from '@/lib/mockData'

export async function GET() {
  const indicators: Indicator[] = []
  const errors: string[] = []
  let usedMockData = false

  try {
    // 1. VIX
    try {
      const vixData = await getVIXData()
      if (vixData) {
        const meta = getIndicatorMeta('vix')
        const previousValue = vixData.historical[vixData.historical.length - 2]?.value || vixData.current
        const change = calculateChange(vixData.current, previousValue)
        
        indicators.push({
          id: 'vix',
          name: meta.name,
          value: vixData.current,
          previousValue,
          change: change.change,
          changePercent: change.changePercent,
          riskLevel: getRiskLevel('vix', vixData.current),
          sparklineData: vixData.historical,
          timestamp: new Date().toISOString(),
          unit: meta.unit
        })
      } else {
        throw new Error('VIX data unavailable')
      }
    } catch (error) {
      errors.push('VIX')
      const mockIndicators = generateMockIndicators()
      const mockVix = mockIndicators.find(i => i.id === 'vix')
      if (mockVix) {
        indicators.push({ ...mockVix, error: 'API 오류' })
      }
      usedMockData = true
    }

    // 2. Put/Call Ratio (VIX/VIX3M)
    try {
      const vixData = await getVIXData()
      const vix3mData = await getVIX3MData()
      
      if (vixData && vix3mData) {
        const meta = getIndicatorMeta('putCallRatio')
        const currentRatio = vixData.current / vix3mData.current
        const previousRatio = vixData.historical[vixData.historical.length - 2]?.value / vix3mData.current || currentRatio
        const change = calculateChange(currentRatio, previousRatio)
        
        const ratioSparkline = vixData.historical.map(point => ({
          date: point.date,
          value: Number((point.value / vix3mData.current).toFixed(2))
        }))
        
        indicators.push({
          id: 'putCallRatio',
          name: meta.name,
          value: Number(currentRatio.toFixed(2)),
          previousValue: Number(previousRatio.toFixed(2)),
          change: change.change,
          changePercent: change.changePercent,
          riskLevel: getRiskLevel('putCallRatio', currentRatio),
          sparklineData: ratioSparkline,
          timestamp: new Date().toISOString(),
          unit: meta.unit
        })
      } else {
        throw new Error('Put/Call ratio data unavailable')
      }
    } catch (error) {
      errors.push('Put/Call Ratio')
      const mockIndicators = generateMockIndicators()
      const mockPutCall = mockIndicators.find(i => i.id === 'putCallRatio')
      if (mockPutCall) {
        indicators.push({ ...mockPutCall, error: 'API 오류' })
      }
      usedMockData = true
    }

    // 3. Drawdown
    try {
      const spxQuote = await getQuote('^GSPC')
      const high52Week = await get52WeekHigh('^GSPC')
      
      if (spxQuote && high52Week) {
        const meta = getIndicatorMeta('drawdown')
        const currentDrawdown = calculateDrawdown(spxQuote.price, high52Week)
        const historicalData = await getHistoricalData('^GSPC', 30)
        
        let sparklineData = historicalData || []
        const drawdownSparkline = sparklineData.map(point => ({
          date: point.date,
          value: Number(calculateDrawdown(point.value, high52Week).toFixed(2))
        }))
        
        const previousDrawdown = drawdownSparkline[drawdownSparkline.length - 2]?.value || currentDrawdown
        const change = calculateChange(currentDrawdown, previousDrawdown)
        
        indicators.push({
          id: 'drawdown',
          name: meta.name,
          value: Number(currentDrawdown.toFixed(2)),
          previousValue: Number(previousDrawdown.toFixed(2)),
          change: change.change,
          changePercent: change.changePercent,
          riskLevel: getRiskLevel('drawdown', currentDrawdown),
          sparklineData: drawdownSparkline,
          timestamp: new Date().toISOString(),
          unit: meta.unit
        })
      } else {
        throw new Error('Drawdown data unavailable')
      }
    } catch (error) {
      errors.push('Drawdown')
      const mockIndicators = generateMockIndicators()
      const mockDrawdown = mockIndicators.find(i => i.id === 'drawdown')
      if (mockDrawdown) {
        indicators.push({ ...mockDrawdown, error: 'API 오류' })
      }
      usedMockData = true
    }

    // 4. RSI
    try {
      const historicalData = await getHistoricalData('^GSPC', 30)
      
      if (historicalData && historicalData.length >= 15) {
        const meta = getIndicatorMeta('rsi')
        const closingPrices = historicalData.map(d => d.value)
        const currentRSI = calculateRSI(closingPrices, 14)
        
        const rsiSparkline = historicalData.slice(-22).map((point, index) => {
          if (index < 14) {
            return { date: point.date, value: 50 }
          }
          const prices = closingPrices.slice(0, index + 1)
          const rsi = calculateRSI(prices, 14)
          return { date: point.date, value: Number(rsi.toFixed(2)) }
        })
        
        const previousRSI = rsiSparkline[rsiSparkline.length - 2]?.value || currentRSI
        const change = calculateChange(currentRSI, previousRSI)
        
        indicators.push({
          id: 'rsi',
          name: meta.name,
          value: Number(currentRSI.toFixed(2)),
          previousValue: Number(previousRSI.toFixed(2)),
          change: change.change,
          changePercent: change.changePercent,
          riskLevel: getRiskLevel('rsi', currentRSI),
          sparklineData: rsiSparkline,
          timestamp: new Date().toISOString(),
          unit: meta.unit
        })
      } else {
        throw new Error('RSI data unavailable')
      }
    } catch (error) {
      errors.push('RSI')
      const mockIndicators = generateMockIndicators()
      const mockRSI = mockIndicators.find(i => i.id === 'rsi')
      if (mockRSI) {
        indicators.push({ ...mockRSI, error: 'API 오류' })
      }
      usedMockData = true
    }

    // 5. Margin Debt
    try {
      const marginData = await getMarginDebt()
      
      if (marginData) {
        const meta = getIndicatorMeta('marginDebt')
        const previousValue = marginData.historical[marginData.historical.length - 2]?.value || marginData.current
        const change = calculateChange(marginData.current, previousValue)
        
        indicators.push({
          id: 'marginDebt',
          name: meta.name,
          value: Number(marginData.current.toFixed(2)),
          previousValue: Number(previousValue.toFixed(2)),
          change: change.change,
          changePercent: change.changePercent,
          riskLevel: getRiskLevel('marginDebt', marginData.current),
          sparklineData: marginData.historical,
          timestamp: new Date().toISOString(),
          unit: meta.unit
        })
      } else {
        throw new Error('Margin debt data unavailable')
      }
    } catch (error) {
      errors.push('Margin Debt')
      const mockIndicators = generateMockIndicators()
      const mockMargin = mockIndicators.find(i => i.id === 'marginDebt')
      if (mockMargin) {
        indicators.push({ ...mockMargin, error: 'API 오류' })
      }
      usedMockData = true
    }

    // 6. High Yield Spread
    try {
      const spreadData = await getHighYieldSpread()
      
      if (spreadData) {
        const meta = getIndicatorMeta('highYieldSpread')
        const previousValue = spreadData.historical[spreadData.historical.length - 2]?.value || spreadData.current
        const change = calculateChange(spreadData.current, previousValue)
        
        indicators.push({
          id: 'highYieldSpread',
          name: meta.name,
          value: Number(spreadData.current.toFixed(2)),
          previousValue: Number(previousValue.toFixed(2)),
          change: change.change,
          changePercent: change.changePercent,
          riskLevel: getRiskLevel('highYieldSpread', spreadData.current),
          sparklineData: spreadData.historical,
          timestamp: new Date().toISOString(),
          unit: meta.unit
        })
      } else {
        throw new Error('High yield spread data unavailable')
      }
    } catch (error) {
      errors.push('High Yield Spread')
      const mockIndicators = generateMockIndicators()
      const mockSpread = mockIndicators.find(i => i.id === 'highYieldSpread')
      if (mockSpread) {
        indicators.push({ ...mockSpread, error: 'API 오류' })
      }
      usedMockData = true
    }

    // If all indicators failed, use full mock data
    if (indicators.length === 0) {
      const response: ApiResponse<Indicator[]> = {
        data: generateMockIndicators(),
        timestamp: new Date().toISOString(),
        isMock: true,
        errors: ['All API calls failed']
      }
      
      return NextResponse.json(response, {
        headers: {
          'Cache-Control': 'public, max-age=300'
        }
      })
    }

    const response: ApiResponse<Indicator[]> = {
      data: indicators,
      timestamp: new Date().toISOString(),
      isMock: usedMockData,
      errors: errors.length > 0 ? errors : undefined
    }

    return NextResponse.json(response, {
      headers: {
        'Cache-Control': 'public, max-age=300'
      }
    })
  } catch (error) {
    console.error('Error in indicators API:', error)
    
    const response: ApiResponse<Indicator[]> = {
      data: generateMockIndicators(),
      timestamp: new Date().toISOString(),
      isMock: true,
      errors: ['Unexpected error occurred']
    }
    
    return NextResponse.json(response, {
      headers: {
        'Cache-Control': 'public, max-age=300'
      }
    })
  }
}
