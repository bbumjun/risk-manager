import { SparklineDataPoint } from './types'

const FRED_BASE_URL = 'https://api.stlouisfed.org/fred/series/observations'

interface FredObservation {
  date: string
  value: string
}

interface FredResponse {
  observations: FredObservation[]
}

export async function getFredSeries(
  seriesId: string,
  limit: number = 100
): Promise<{ date: string; value: number }[] | null> {
  const apiKey = process.env.FRED_API_KEY

  if (!apiKey) {
    console.warn('FRED_API_KEY not found in environment variables')
    return null
  }

  try {
    const url = new URL(FRED_BASE_URL)
    url.searchParams.append('series_id', seriesId)
    url.searchParams.append('api_key', apiKey)
    url.searchParams.append('file_type', 'json')
    url.searchParams.append('sort_order', 'desc')
    url.searchParams.append('limit', limit.toString())

    const response = await fetch(url.toString())

    if (!response.ok) {
      console.error(`FRED API error: ${response.status} ${response.statusText}`)
      return null
    }

    const data: FredResponse = await response.json()

    if (!data.observations || data.observations.length === 0) {
      return null
    }

    const validData = data.observations
      .filter(obs => obs.value !== '.')
      .map(obs => ({
        date: obs.date,
        value: parseFloat(obs.value)
      }))
      .filter(obs => !isNaN(obs.value))

    return validData.reverse()
  } catch (error) {
    console.error(`Error fetching FRED series ${seriesId}:`, error)
    return null
  }
}

export async function getHighYieldSpread(): Promise<{
  current: number
  historical: SparklineDataPoint[]
} | null> {
  try {
    const data = await getFredSeries('BAMLH0A0HYM2', 22)

    if (!data || data.length === 0) {
      return null
    }

    const current = data[data.length - 1].value
    const historical: SparklineDataPoint[] = data.map(item => ({
      date: item.date,
      value: Number(item.value.toFixed(2))
    }))

    return {
      current,
      historical
    }
  } catch (error) {
    console.error('Error fetching high yield spread:', error)
    return null
  }
}

export async function getMarginDebt(): Promise<{
  current: number
  historical: SparklineDataPoint[]
  lastUpdated: string
} | null> {
  try {
    const data = await getFredSeries('BOGZ1FL663067003Q', 8)

    if (!data || data.length === 0) {
      return null
    }

    const current = data[data.length - 1].value / 1000
    const lastUpdated = data[data.length - 1].date
    
    const historical: SparklineDataPoint[] = data.map(item => ({
      date: item.date,
      value: Number((item.value / 1000).toFixed(2))
    }))

    return {
      current,
      historical,
      lastUpdated
    }
  } catch (error) {
    console.error('Error fetching margin debt:', error)
    return null
  }
}
