export function CardSkeleton() {
  return (
    <div className="bg-slate-800/50 rounded-xl p-5 border-l-4 border-slate-700 animate-pulse">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="h-4 w-24 bg-slate-700 rounded mb-2"></div>
          <div className="h-3 w-40 bg-slate-700 rounded"></div>
        </div>
        <div className="h-6 w-12 bg-slate-700 rounded-full"></div>
      </div>
      
      <div className="mb-4">
        <div className="h-9 w-32 bg-slate-700 rounded mb-2"></div>
        <div className="h-5 w-28 bg-slate-700 rounded"></div>
      </div>
      
      <div className="h-16 bg-slate-700 rounded mb-3"></div>
    </div>
  )
}

export function TickerSkeleton() {
  return (
    <div className="flex items-center gap-2 animate-pulse">
      <div className="h-4 w-20 bg-slate-700 rounded"></div>
      <div className="h-6 w-24 bg-slate-700 rounded"></div>
      <div className="h-4 w-16 bg-slate-700 rounded"></div>
    </div>
  )
}
