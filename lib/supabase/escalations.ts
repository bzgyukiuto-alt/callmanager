import { supabase } from './client'
import type { Escalation, EscalationInsert, EscalationUpdate } from './types'

export async function fetchEscalations(): Promise<Escalation[]> {
  const { data, error } = await supabase
    .from('escalations')
    .select('*')
    .order('escalated_at', { ascending: false })

  if (error) throw new Error('エスカレ案件の取得に失敗しました')
  return data ?? []
}

export async function createEscalation(input: EscalationInsert): Promise<Escalation> {
  const { data, error } = await supabase
    .from('escalations')
    .insert(input)
    .select()
    .single()

  if (error) throw new Error('エスカレ案件の登録に失敗しました')
  return data
}

export async function updateEscalation(id: string, input: EscalationUpdate): Promise<void> {
  const { error } = await supabase
    .from('escalations')
    .update(input)
    .eq('id', id)

  if (error) throw new Error('エスカレ案件の更新に失敗しました')
}

export async function resolveEscalation(id: string): Promise<void> {
  const { error } = await supabase
    .from('escalations')
    .update({ status: '解決済み', resolved_at: new Date().toISOString() })
    .eq('id', id)

  if (error) throw new Error('エスカレ案件の解決に失敗しました')
}

export async function deleteEscalation(id: string): Promise<void> {
  const { error } = await supabase
    .from('escalations')
    .delete()
    .eq('id', id)

  if (error) throw new Error('エスカレ案件の削除に失敗しました')
}
