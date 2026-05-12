import { supabase } from './client'
import type { Minutes, MinutesInsert } from './types'

/** 議事録一覧（meeting_date 降順） */
export async function fetchMinutes(): Promise<Minutes[]> {
  const { data, error } = await supabase
    .from('minutes')
    .select('*')
    .order('meeting_date', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error('議事録の取得に失敗しました')
  }
  return data ?? []
}

/** 新規保存 */
export async function saveMinute(data: MinutesInsert): Promise<Minutes> {
  const { data: row, error } = await supabase
    .from('minutes')
    .insert(data)
    .select()
    .single()

  if (error || !row) {
    throw new Error('議事録の保存に失敗しました')
  }
  return row
}

/** 更新 */
export async function updateMinute(id: string, data: Partial<MinutesInsert>): Promise<void> {
  const { error } = await supabase
    .from('minutes')
    .update(data)
    .eq('id', id)

  if (error) {
    throw new Error('議事録の更新に失敗しました')
  }
}

/** 削除 */
export async function deleteMinute(id: string): Promise<void> {
  const { error } = await supabase
    .from('minutes')
    .delete()
    .eq('id', id)

  if (error) {
    throw new Error('議事録の削除に失敗しました')
  }
}

/** ID 指定取得 */
export async function fetchMinuteById(id: string): Promise<Minutes> {
  const { data, error } = await supabase
    .from('minutes')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !data) {
    throw new Error('議事録の取得に失敗しました')
  }
  return data
}
