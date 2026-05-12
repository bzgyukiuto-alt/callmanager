import { supabase } from './client'
import type { Trainee, TraineeInsert, TraineeScore, TraineeScoreInsert } from './types'

/** 新人一覧（入社日降順） */
export async function fetchTrainees(): Promise<Trainee[]> {
  const { data, error } = await supabase
    .from('trainees')
    .select('*')
    .order('joined_at', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) throw new Error('新人情報の取得に失敗しました')
  return data ?? []
}

/** 新人登録 */
export async function createTrainee(data: TraineeInsert): Promise<Trainee> {
  const { data: row, error } = await supabase
    .from('trainees')
    .insert(data)
    .select()
    .single()

  if (error || !row) throw new Error('新人の登録に失敗しました')
  return row
}

/** 新人情報更新 */
export async function updateTrainee(id: string, data: Partial<TraineeInsert>): Promise<void> {
  const { error } = await supabase
    .from('trainees')
    .update(data)
    .eq('id', id)

  if (error) throw new Error('新人情報の更新に失敗しました')
}

/** 特定新人のスコア一覧（評価日昇順） */
export async function fetchScoresByTrainee(traineeId: string): Promise<TraineeScore[]> {
  const { data, error } = await supabase
    .from('trainee_scores')
    .select('*')
    .eq('trainee_id', traineeId)
    .order('evaluated_at', { ascending: true })

  if (error) throw new Error('スコアの取得に失敗しました')
  return data ?? []
}

/** 全新人の全スコア（一覧表示・CSV 用） */
export async function fetchAllScores(): Promise<TraineeScore[]> {
  const { data, error } = await supabase
    .from('trainee_scores')
    .select('*')
    .order('evaluated_at', { ascending: true })

  if (error) throw new Error('スコアの取得に失敗しました')
  return data ?? []
}

/** スコア保存 */
export async function saveScore(data: TraineeScoreInsert): Promise<TraineeScore> {
  const { data: row, error } = await supabase
    .from('trainee_scores')
    .insert(data)
    .select()
    .single()

  if (error || !row) throw new Error('スコアの保存に失敗しました')
  return row
}
