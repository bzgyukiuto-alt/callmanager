'use client'

import { useState } from 'react'
import { Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/toast'
import { saveScore } from '@/lib/supabase/trainees'
import type { ScoreValue } from '@/lib/supabase/types'

const SCORE_FIELDS = [
  { key: 'knowledge',     label: '基礎知識'         },
  { key: 'speed',         label: '対応速度'         },
  { key: 'accuracy',      label: '正確性'           },
  { key: 'communication', label: 'コミュニケーション' },
  { key: 'self_solve',    label: '自己解決力'        },
] as const

type ScoreFieldKey = (typeof SCORE_FIELDS)[number]['key']

interface ScoreFormProps {
  traineeId: string
  onSaved: () => void
}

export function ScoreForm({ traineeId, onSaved }: ScoreFormProps) {
  const today = new Date().toISOString().slice(0, 10)
  const [evaluatedAt, setEvaluatedAt] = useState(today)
  const [scores, setScores] = useState<Record<ScoreFieldKey, ScoreValue>>({
    knowledge:     3,
    speed:         3,
    accuracy:      3,
    communication: 3,
    self_solve:    3,
  })
  const [note,   setNote]   = useState('')
  const [saving, setSaving] = useState(false)
  const { showToast } = useToast()

  function setScore(key: ScoreFieldKey, value: number) {
    const clamped = Math.min(5, Math.max(1, value)) as ScoreValue
    setScores((prev) => ({ ...prev, [key]: clamped }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      setSaving(true)
      await saveScore({
        trainee_id:    traineeId,
        evaluated_at:  evaluatedAt,
        knowledge:     scores.knowledge,
        speed:         scores.speed,
        accuracy:      scores.accuracy,
        communication: scores.communication,
        self_solve:    scores.self_solve,
        note:          note.trim() || null,
      })
      showToast('スコアを保存しました', 'success')
      onSaved()
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'エラーが発生しました', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      {/* 評価日 */}
      <div className="flex flex-col gap-1">
        <label htmlFor={`eval-date-${traineeId}`} className="text-xs font-medium text-foreground">
          評価日
        </label>
        <input
          id={`eval-date-${traineeId}`}
          type="date"
          value={evaluatedAt}
          onChange={(e) => setEvaluatedAt(e.target.value)}
          className="h-9 w-36 rounded-md border border-input bg-transparent px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      {/* スコア項目 */}
      <div className="flex flex-col gap-2">
        {SCORE_FIELDS.map(({ key, label }) => (
          <div key={key} className="flex items-center gap-2">
            <span className="w-28 text-xs text-foreground shrink-0">{label}</span>
            <input
              type="range"
              min={1}
              max={5}
              step={1}
              value={scores[key]}
              onChange={(e) => setScore(key, Number(e.target.value))}
              className="w-24 accent-primary"
            />
            <span className="w-5 text-center text-sm font-semibold text-primary">
              {scores[key]}
            </span>
          </div>
        ))}
      </div>

      {/* コメント */}
      <div className="flex flex-col gap-1">
        <label htmlFor={`score-note-${traineeId}`} className="text-xs font-medium text-foreground">
          コメント（任意）
        </label>
        <textarea
          id={`score-note-${traineeId}`}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
        />
      </div>

      <Button type="submit" size="md" disabled={saving} className="w-full">
        <Save size={15} />
        {saving ? '保存中...' : 'スコアを保存'}
      </Button>
    </form>
  )
}
