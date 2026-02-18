'use client'

import { SWRConfig } from 'swr'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SWRConfig
      value={{
        fetcher: (url: string) => fetch(url).then(res => res.json()),
        refreshInterval: 300000,
        revalidateOnFocus: false,
        dedupingInterval: 10000
      }}
    >
      {children}
    </SWRConfig>
  )
}
