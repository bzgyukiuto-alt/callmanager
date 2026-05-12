'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { ScoreForm } from './score-form'
import { RadarChart } from './radar-chart'
import { TrendChart } from './trend-chart'
import { calcAverage, getMasteryLevel, masteryBgMap } from '@/lib/trainees/score-utils'
import { ChevronDown, ChevronUp } from 'lucide-react'
import type { Trainee, TraineeScore } from '@/lib/supabase/types'

interface TraineeListProps {
  trainees:    Trainee[]
  allScores:   TraineeScore[]
  loading:     boolean
  onEdit:      (trainee: Trainee) => void
  onScoreSaved: () => void
}

export function TraineeList({
  trainees,
  allScores,
  loading,
  onEdit,
  onScoreSaved,
}: TraineeListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)

  function getLatestScore(traineeId: string): TraineeScore | null {
    const list = allScores
      .filter((s) => s.trainee_id === traineeId)
      .sort((a, b) => b.evaluated_at.localeCompare(a.evaluated_at))
    return list[0] ?? null
  }

  function getScores(traineeId: string): TraineeScore[] {
    return allScores.filter((s) => s.trainee_id === traineeId)
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="sm" />
      </div>
    )
  }

  if (trainees.length === 0) {
    return (
      <p className="py-12 text-center text-[14px] text-muted-foreground">
        まだ新人スタッフが登録されていません。上のフォームから登録してください。
      </p>
    )
  }

  return (
    <div className="overflow-x-auto -mx-1">
      <table className="w-full text-[13.5px]">
        <thead>
          <tr className="border-b border-border/60">
            {['氏名', '入社日', '総合スコア', '習熟レベル', '操作'].map((h) => (
              <th key={h} className="px-4 py-2.5 text-left text-[11px] font-semibold
                uppercase tracking-wider text-muted-foreground">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/50">
          {trainees.map((trainee) => {
            const latest    = getLatestScore(trainee.id)
            const scores    = getScores(trainee.id)
            const avg       = latest ? calcAverage(latest) : null
            const level     = avg !== null ? getMasteryLevel(avg) : null
            const isExpanded = expandedId === trainee.id

            return (
              <React.Fragment key={trainee.id}>
                {/* Main row */}
                <tr
                  className="cursor-pointer transition-colors hover:bg-black/[0.02]"
                  onClick={() => setExpandedId(isExpanded ? null : trainee.id)}
                >
                  <td className="px-4 py-3.5 font-semibold text-foreground">{trainee.name}</td>
                  <td className="px-4 py-3.5 text-muted-foreground">{trainee.joined_at ?? '—'}</td>
                  <td className="px-4 py-3.5 font-medium text-foreground">
                    {avg !== null ? avg.toFixed(1) : '—'}
                  </td>
                  <td className="px-4 py-3.5">
                    {level ? (
                      <span
                        className={[
                          'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                          level.color,
                          masteryBgMap[level.color] ?? '',
                        ].join(' ')}
                      >
                        {level.label}
                      </span>
                    ) : (
                      <span className="text-muted-foreground text-[12px]">未評価</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setExpandedId(isExpanded ? null : trainee.id)}
                        className="gap-1"
                      >
                        {isExpanded
                          ? <><ChevronUp size={12} />閉じる</>
                          : <><ChevronDown size={12} />スコア入力</>
                        }
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(trainee)}
                      >
                        編集
                      </Button>
                    </div>
                  </td>
                </tr>

                {/* Expanded row */}
                {isExpanded && (
                  <tr className="bg-secondary/40">
                    <td colSpan={5} className="px-4 py-6">
                      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                        <div>
                          <p className="section-title mb-3">スコア入力</p>
                          <ScoreForm traineeId={trainee.id} onSaved={onScoreSaved} />
                        </div>
                        <div>
                          <p className="section-title mb-3">最新スコア</p>
                          {latest ? (
                            <RadarChart score={latest} />
                          ) : (
                            <p className="py-8 text-center text-[13px] text-muted-foreground">
                              まだスコアがありません
                            </p>
                          )}
                        </div>
                        <div>
                          <p className="section-title mb-3">スコア推移</p>
                          <TrendChart scores={scores} />
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
