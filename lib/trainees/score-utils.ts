import type { TraineeScore, ScoreValue } from '../supabase/types'

/** 5 項目の平均スコアを算出（null 項目はスキップ） */
export function calcAverage(score: TraineeScore): number {
  const fields: (ScoreValue | null)[] = [
    score.knowledge,
    score.speed,
    score.accuracy,
    score.communication,
    score.self_solve,
  ]
  const values = fields.filter((v): v is ScoreValue => v !== null)
  if (values.length === 0) return 0
  return values.reduce((sum, v) => sum + v, 0) / values.length
}

/**
 * 平均スコアから習熟レベルを返す
 *
 * | 平均       | レベル     | color クラス        |
 * |-----------|-----------|-------------------|
 * | 1.0〜2.4  | 研修中     | text-destructive   |
 * | 2.5〜3.4  | 習熟中     | text-status-active |
 * | 3.5〜4.4  | 一人立ち可  | text-status-done   |
 * | 4.5〜5.0  | 即戦力     | text-primary       |
 */
export function getMasteryLevel(avg: number): { label: string; color: string } {
  if (avg < 2.5) return { label: '研修中',    color: 'text-destructive'    }
  if (avg < 3.5) return { label: '習熟中',    color: 'text-status-active'  }
  if (avg < 4.5) return { label: '一人立ち可', color: 'text-status-done'    }
  return           { label: '即戦力',    color: 'text-primary'         }
}

/** color クラスに対応する背景クラス */
export const masteryBgMap: Record<string, string> = {
  'text-destructive':   'bg-destructive/10',
  'text-status-active': 'bg-status-active/10',
  'text-status-done':   'bg-status-done/10',
  'text-primary':       'bg-primary/10',
}
