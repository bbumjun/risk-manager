import YahooFinance from 'yahoo-finance2'
import { MarketIndex, SparklineDataPoint } from './types'

const yf = new YahooFinance({ suppressNotices: ['yahooSurvey'] })

interface YahooQuote {
  regularMarketPrice?: number
  regularMarketChange?: number
  regularMarketChangePercent?: number
  fiftyTwoWeekHigh?: number
}

interface YahooChartQuote {
  date: Date | null
  close: number | null
}

interface YahooChartResult {
  quotes: YahooChartQuote[]
}

export async function getQuote(symbol: string): Promise<{
  price: number
  change: number
  changePercent: number
  timestamp: string
} | null> {
  try {
    const quote = await yf.quote(symbol) as YahooQuote
    
    if (!quote || !quote.regularMarketPrice) {
      return null
    }

    return {
      price: quote.regularMarketPrice,
      change: quote.regularMarketChange || 0,
      changePercent: quote.regularMarketChangePercent || 0,
      timestamp: new Date().toISOString()
    }
  } catch (error) {
    console.error(`Error fetching quote for ${symbol}:`, error)
    return null
  }
}

export async function getHistoricalData(
  symbol: string,
  days: number = 30
): Promise<SparklineDataPoint[] | null> {
  try {
    const endDate = new Date()
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)

    const result = await yf.chart(symbol, {
      period1: startDate,
      period2: endDate,
      interval: '1d' as const
    }) as unknown as YahooChartResult

    if (!result || !result.quotes || result.quotes.length === 0) {
      return null
    }

    const data: SparklineDataPoint[] = result.quotes
      .filter((quote: YahooChartQuote) => quote.close !== null && quote.date !== null)
      .map((quote: YahooChartQuote) => ({
        date: quote.date!.toISOString().split('T')[0],
        value: Number(quote.close!.toFixed(2))
      }))

    return data
  } catch (error) {
    console.error(`Error fetching historical data for ${symbol}:`, error)
    return null
  }
}

export async function getVIXData(): Promise<{
  current: number
  historical: SparklineDataPoint[]
} | null> {
  try {
    const quote = await getQuote('^VIX')
    const historical = await getHistoricalData('^VIX', 30)

    if (!quote || !historical) {
      return null
    }

    return {
      current: quote.price,
      historical
    }
  } catch (error) {
    console.error('Error fetching VIX data:', error)
    return null
  }
}

export async function getVIX3MData(): Promise<{ current: number } | null> {
  try {
    const quote = await getQuote('^VIX3M')
    
    if (!quote) {
      return null
    }

    return {
      current: quote.price
    }
  } catch (error) {
    console.error('Error fetching VIX3M data:', error)
    return null
  }
}

export async function getIndices(): Promise<MarketIndex[] | null> {
  try {
    const symbols = [
      { symbol: '^GSPC', name: 'S&P 500' },
      { symbol: '^IXIC', name: 'NASDAQ' },
      { symbol: '^DJI', name: 'Dow Jones' }
    ]

    const results = await Promise.all(
      symbols.map(async ({ symbol, name }) => {
        const quote = await getQuote(symbol)
        if (!quote) return null

        return {
          symbol,
          name,
          value: quote.price,
          change: quote.change,
          changePercent: quote.changePercent,
          timestamp: quote.timestamp
        }
      })
    )

    const validResults = results.filter((result): result is MarketIndex => result !== null)
    
    if (validResults.length === 0) {
      return null
    }

    return validResults
  } catch (error) {
    console.error('Error fetching indices:', error)
    return null
  }
}

export async function get52WeekHigh(symbol: string): Promise<number | null> {
  try {
    const quote = await yf.quote(symbol) as YahooQuote
    
    if (!quote || !quote.fiftyTwoWeekHigh) {
      return null
    }

    return quote.fiftyTwoWeekHigh
  } catch (error) {
    console.error(`Error fetching 52-week high for ${symbol}:`, error)
    return null
  }
}
