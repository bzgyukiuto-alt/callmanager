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

interface AssigneeChartProps {
  inquiries: Inquiry[]
}

export function AssigneeChart({ inquiries }: AssigneeChartProps) {
  const { assignees, totalCounts, pendingCounts } = useMemo(() => {
    // データから担当者を動的に取得（空・null を除外し、件数降順でソート）
    const assignees = Array.from(
      new Set(inquiries.map((r) => r.assignee).filter((a): a is string => !!a))
    ).sort((a, b) => {
      const countA = inquiries.filter((r) => r.assignee === a).length
      const countB = inquiries.filter((r) => r.assignee === b).length
      return countB - countA
    })

    const totalCounts  = assignees.map((name) => inquiries.filter((r) => r.assignee === name).length)
    const pendingCounts = assignees.map(
      (name) =>
        inquiries.filter(
          (r) => r.assignee === name && (r.status === '対応中' || r.status === '連絡待ち'),
        ).length,
    )
    return { assignees, totalCounts, pendingCounts }
  }, [inquiries])

  const data = {
    labels: assignees,
    datasets: [
      {
        label: '総担当件数',
        data: totalCounts,
        backgroundColor: '#007AFF',
        borderRadius: 3,
      },
      {
        label: '未完了件数',
        data: pendingCounts,
        backgroundColor: '#FF9500',
        borderRadius: 3,
      },
    ],
  }

  const options = {
    indexAxis: 'y' as const,
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: { boxWidth: 12, font: { size: 12 } },
      },
    },
    scales: {
      x: {
        beginAtZero: true,
        ticks: { precision: 0 },
      },
    },
  }

  return (
    <Card>
      <CardHeader>
        <h3 className="text-sm font-medium text-foreground">対応者別</h3>
      </CardHeader>
      <CardContent>
        {assignees.length === 0 ? (
          <div className="h-52 flex items-center justify-center">
            <p className="text-[13px] text-muted-foreground">
              担当者データがありません。<br />
              Excelの「担当者」列を確認してください。
            </p>
          </div>
        ) : (
          <div className="h-52">
            <Bar data={data} options={options} />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
