import { NextResponse } from 'next/server'
import { MarketIndex, ApiResponse } from '@/lib/types'
import { getIndices } from '@/lib/yahooFinance'
import { generateMockIndices } from '@/lib/mockData'

export async function GET() {
  try {
    const indices = await getIndices()
    
    if (!indices || indices.length === 0) {
      const response: ApiResponse<MarketIndex[]> = {
        data: generateMockIndices(),
        timestamp: new Date().toISOString(),
        isMock: true,
        errors: ['Yahoo Finance API unavailable']
      }
      
      return NextResponse.json(response, {
        headers: {
          'Cache-Control': 'public, max-age=300'
        }
      })
    }

    const response: ApiResponse<MarketIndex[]> = {
      data: indices,
      timestamp: new Date().toISOString(),
      isMock: false
    }

    return NextResponse.json(response, {
      headers: {
        'Cache-Control': 'public, max-age=300'
      }
    })
  } catch (error) {
    console.error('Error in indices API:', error)
    
    const response: ApiResponse<MarketIndex[]> = {
      data: generateMockIndices(),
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
