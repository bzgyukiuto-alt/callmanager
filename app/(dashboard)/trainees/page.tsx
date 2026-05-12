'use client'

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { TraineeForm } from '@/components/features/trainees/trainee-form'
import { TraineeList } from '@/components/features/trainees/trainee-list'
import { useToast } from '@/components/ui/toast'
import { fetchTrainees, fetchAllScores } from '@/lib/supabase/trainees'
import { calcAverage } from '@/lib/trainees/score-utils'
import { Download } from 'lucide-react'
import type { Trainee, TraineeScore } from '@/lib/supabase/types'

export default function TraineesPage() {
  const [trainees,       setTrainees]       = useState<Trainee[]>([])
  const [allScores,      setAllScores]      = useState<TraineeScore[]>([])
  const [loading,        setLoading]        = useState(true)
  const [editingTrainee, setEditingTrainee] = useState<Trainee | null>(null)
  const { showToast } = useToast()

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [t, s] = await Promise.all([fetchTrainees(), fetchAllScores()])
      setTrainees(t)
      setAllScores(s)
    } catch {
      showToast('データの取得に失敗しました', 'error')
    } finally {
      setLoading(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => { loadData() }, [loadData])

  function handleSaved() {
    loadData()
    setEditingTrainee(null)
  }

  return (
    <div className="flex flex-col gap-6 animate-up">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-foreground tracking-tight">新人習熟度管理</h1>
          <p className="mt-1 text-[13.5px] text-muted-foreground">
            新人スタッフの登録・評価スコア入力・習熟度の可視化
          </p>
        </div>
        {trainees.length > 0 && allScores.length > 0 && (
          <Button variant="outline" size="sm" onClick={() => exportCsv(trainees, allScores)}>
            <Download size={13} strokeWidth={2} />
            CSVでダウンロード
          </Button>
        )}
      </div>

      {/* 新人登録 / 編集フォーム */}
      <div className="rounded-2xl border border-black/[0.06] bg-card shadow-card p-6">
        <p className="section-title mb-4">
          {editingTrainee ? '新人情報を編集' : '新人を登録'}
        </p>
        <TraineeForm
          key={editingTrainee?.id ?? 'new'}
          existing={editingTrainee ?? undefined}
          onSaved={handleSaved}
          onCancel={editingTrainee ? () => setEditingTrainee(null) : undefined}
        />
      </div>

      {/* 新人一覧テーブル */}
      <div className="rounded-2xl border border-black/[0.06] bg-card shadow-card p-6">
        <p className="section-title mb-4">新人一覧</p>
        <TraineeList
          trainees={trainees}
          allScores={allScores}
          loading={loading}
          onEdit={setEditingTrainee}
          onScoreSaved={loadData}
        />
      </div>
    </div>
  )
}

function exportCsv(trainees: Trainee[], scores: TraineeScore[]) {
  const header = [
    '氏名', '入社日', '評価日',
    '基礎知識', '対応速度', '正確性', 'コミュニケーション', '自己解決力',
    '平均スコア', 'コメント',
  ]
  const rows = scores.map((s) => {
    const trainee = trainees.find((t) => t.id === s.trainee_id)
    const avg = calcAverage(s).toFixed(2)
    return [
      trainee?.name      ?? '',
      trainee?.joined_at ?? '',
      s.evaluated_at,
      s.knowledge        ?? '',
      s.speed            ?? '',
      s.accuracy         ?? '',
      s.communication    ?? '',
      s.self_solve       ?? '',
      avg,
      s.note             ?? '',
    ]
  })
  const csv  = [header, ...rows].map((r) => r.join(',')).join('\n')
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href     = url
  a.download = `trainee-scores_${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
