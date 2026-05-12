'use client'

import { useMemo } from 'react'
import { Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Inquiry } from '@/lib/supabase/types'

ChartJS.register(ArcElement, Tooltip, Legend)

interface StatusChartProps {
  inquiries: Inquiry[]
}

export function StatusChart({ inquiries }: StatusChartProps) {
  const counts = useMemo(() => {
    const active  = inquiries.filter((r) => r.status === '対応中').length
    const waiting = inquiries.filter((r) => r.status === '連絡待ち').length
    const done    = inquiries.filter((r) => r.status === '完了').length
    return { active, waiting, done }
  }, [inquiries])

  const data = {
    labels: ['対応中', '連絡待ち', '完了'],
    datasets: [
      {
        data: [counts.active, counts.waiting, counts.done],
        backgroundColor: ['#f59e0b', '#3b82f6', '#10b981'],
        borderWidth: 0,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
  }

  return (
    <Card>
      <CardHeader>
        <h3 className="text-sm font-medium text-foreground">ステータス別</h3>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-6">
          <div className="h-40 w-40 flex-shrink-0">
            <Doughnut data={data} options={options} />
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Badge variant="status-active">{counts.active} 件</Badge>
              <span className="text-sm text-muted-foreground">対応中</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="status-waiting">{counts.waiting} 件</Badge>
              <span className="text-sm text-muted-foreground">連絡待ち</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="status-done">{counts.done} 件</Badge>
              <span className="text-sm text-muted-foreground">完了</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
