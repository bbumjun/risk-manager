import { RiskLevel } from '@/lib/types'

interface RiskBadgeProps {
  level: RiskLevel
}

export function RiskBadge({ level }: RiskBadgeProps) {
  const config = {
    low: {
      bg: 'bg-green-500/20',
      text: 'text-green-400',
      label: '안전'
    },
    medium: {
      bg: 'bg-amber-500/20',
      text: 'text-amber-400',
      label: '주의'
    },
    high: {
      bg: 'bg-red-500/20',
      text: 'text-red-400',
      label: '위험'
    }
  }

  const { bg, text, label } = config[level]

  return (
    <span className={`${bg} ${text} px-2 py-1 rounded-full text-xs font-medium`}>
      {label}
    </span>
  )
}
