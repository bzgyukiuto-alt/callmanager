'use client'

import { useMemo } from 'react'
import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import type { Inquiry } from '@/lib/supabase/types'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend)

const CATEGORIES = ['出水不良', '水漏れ', '味', 'エラー', '異物', '異音', 'アプリ', 'その他']

const CATEGORY_COLORS = [
  '#3b82f6', // 出水不良 — blue
  '#06b6d4', // 水漏れ   — cyan
  '#10b981', // 味       — emerald
  '#ef4444', // エラー   — red
  '#f97316', // 異物     — orange
  '#8b5cf6', // 異音     — violet
  '#6366f1', // アプリ   — indigo
  '#94a3b8', // その他   — slate
]

interface CategoryChartProps {
  inquiries: Inquiry[]
}

export function CategoryChart({ inquiries }: CategoryChartProps) {
  const counts = useMemo(() => {
    return CATEGORIES.map((cat) => inquiries.filter((r) => r.category === cat).length)
  }, [inquiries])

  const total = inquiries.length

  const data = {
    labels: CATEGORIES,
    datasets: [
      {
        label: '件数',
        data: counts,
        backgroundColor: CATEGORY_COLORS,
        borderRadius: 3,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { precision: 0 },
      },
    },
  }

  return (
    <Card>
      <CardHeader>
        <h3 className="text-sm font-medium text-foreground">カテゴリ別</h3>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="h-48">
          <Bar data={data} options={options} />
        </div>

        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="px-4 py-2 font-medium">カテゴリ</th>
                  <th className="px-4 py-2 text-right font-medium">件数</th>
                  <th className="px-4 py-2 text-right font-medium">割合</th>
                </tr>
              </thead>
              <tbody>
                {CATEGORIES.map((cat, i) => {
                  const count = counts[i]
                  const pct = total === 0 ? '0.0' : ((count / total) * 100).toFixed(1)
                  return (
                    <tr key={cat} className="border-b border-border last:border-0">
                      <td className="px-4 py-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="inline-block h-2.5 w-2.5 rounded-full flex-shrink-0"
                            style={{ backgroundColor: CATEGORY_COLORS[i] }}
                          />
                          <span className="text-foreground">{cat}</span>
                        </div>
                      </td>
                      <td className="px-4 py-2 text-right text-foreground">{count}</td>
                      <td className="px-4 py-2 text-right text-muted-foreground">{pct}%</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </CardContent>
    </Card>
  )
}
