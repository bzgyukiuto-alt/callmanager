'use client'

import type { Inquiry } from '@/lib/supabase/types'

interface SummaryCardsProps {
  inquiries: Inquiry[]
}

export function SummaryCards({ inquiries }: SummaryCardsProps) {
  const total = inquiries.length

  const doneCount = inquiries.filter((r) => r.status === '完了').length
  const completionRate = total === 0 ? 0 : (doneCount / total) * 100

  const pendingCount = inquiries.filter(
    (r) => r.status === '対応中' || r.status === '連絡待ち',
  ).length

  const rateColor = completionRate >= 80 ? 'text-status-done' : 'text-status-active'

  const cards = [
    {
      label: '総件数',
      value: total.toLocaleString(),
      unit: '件',
      valueClass: 'text-foreground',
    },
    {
      label: '完了率',
      value: completionRate.toFixed(1),
      unit: '%',
      valueClass: rateColor,
    },
    {
      label: '未対応件数',
      value: pendingCount.toLocaleString(),
      unit: '件（対応中 + 連絡待ち）',
      valueClass: 'text-status-active',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {cards.map(({ label, value, unit, valueClass }) => (
        <div
          key={label}
          className="rounded-2xl border border-black/[0.06] bg-card shadow-card px-6 py-5"
        >
          <p className="text-[12.5px] font-medium text-muted-foreground">{label}</p>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className={['text-[32px] font-bold leading-none tracking-tight', valueClass].join(' ')}>
              {value}
            </span>
            <span className="text-[12px] text-muted-foreground">{unit}</span>
          </div>
        </div>
      ))}
    </div>
  )
}
