'use client'

import { useMemo } from 'react'
import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js'
import { calcAverage } from '@/lib/trainees/score-utils'
import type { TraineeScore } from '@/lib/supabase/types'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend)

interface TrendChartProps {
  scores: TraineeScore[]
}

export function TrendChart({ scores }: TrendChartProps) {
  const sorted = useMemo(
    () => [...scores].sort((a, b) => a.evaluated_at.localeCompare(b.evaluated_at)),
    [scores],
  )

  if (sorted.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        スコアデータがありません
      </p>
    )
  }

  const data = {
    labels: sorted.map((s) => s.evaluated_at),
    datasets: [
      {
        label: '総合スコア',
        data: sorted.map((s) => parseFloat(calcAverage(s).toFixed(2))),
        borderColor:     '#007AFF',
        backgroundColor: 'rgba(0, 122, 255, 0.10)',
        pointBackgroundColor: '#007AFF',
        fill: true,
        tension: 0.3,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: { min: 0, max: 5, ticks: { stepSize: 1 } },
      x: { ticks: { font: { size: 10 } } },
    },
    plugins: { legend: { display: false } },
  }

  return (
    <div className="h-48">
      <Line data={data} options={options} />
    </div>
  )
}
