'use client'

import { Radar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js'
import type { TraineeScore } from '@/lib/supabase/types'

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend)

const LABELS = ['基礎知識', '対応速度', '正確性', 'コミュニケーション', '自己解決力']

interface RadarChartProps {
  score: TraineeScore
}

export function RadarChart({ score }: RadarChartProps) {
  const data = {
    labels: LABELS,
    datasets: [
      {
        label: '最新スコア',
        data: [
          score.knowledge     ?? 0,
          score.speed         ?? 0,
          score.accuracy      ?? 0,
          score.communication ?? 0,
          score.self_solve    ?? 0,
        ],
        backgroundColor: 'rgba(0, 122, 255, 0.18)',
        borderColor:     '#007AFF',
        pointBackgroundColor: '#007AFF',
        borderWidth: 2,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        min: 0,
        max: 5,
        ticks: { stepSize: 1, font: { size: 10 } },
        pointLabels: { font: { size: 10 } },
      },
    },
    plugins: { legend: { display: false } },
  }

  return (
    <div className="h-52">
      <Radar data={data} options={options} />
    </div>
  )
}
