'use client'

import { useState, useEffect } from 'react'

export function useMarketStatus() {
  const [status, setStatus] = useState({ isOpen: false, statusText: '시장 마감' })

  useEffect(() => {
    const checkMarketStatus = () => {
      const now = new Date()
      const etTime = new Date(now.toLocaleString('en-US', { timeZone: 'America/New_York' }))
      
      const day = etTime.getDay()
      const hours = etTime.getHours()
      const minutes = etTime.getMinutes()
      const totalMinutes = hours * 60 + minutes
      
      const marketOpenMinutes = 9 * 60 + 30
      const marketCloseMinutes = 16 * 60
      
      const isWeekday = day >= 1 && day <= 5
      const isDuringMarketHours = totalMinutes >= marketOpenMinutes && totalMinutes < marketCloseMinutes
      
      const isOpen = isWeekday && isDuringMarketHours
      
      setStatus({
        isOpen,
        statusText: isOpen ? '시장 운영 중' : '시장 마감'
      })
    }

    checkMarketStatus()
    const interval = setInterval(checkMarketStatus, 60000)

    return () => clearInterval(interval)
  }, [])

  return status
}
