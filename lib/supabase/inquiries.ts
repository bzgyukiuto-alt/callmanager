import { supabase } from './client'
import type { Inquiry, InquiryStatus } from './types'
import type { InquiryRow } from '../excel/parse-inquiries'

type InquiryInsertRow = {
  no: number
  date: string | null
  customer_id: string | null
  category: string | null
  content: string | null
  answer: string | null
  status: InquiryStatus | null
  assignee: string | null
  completed_at: string | null
}

const BATCH_SIZE = 500

/** Excel パース結果の status 文字列を InquiryStatus に変換（不一致は null） */
function toInquiryStatus(value: string | null): InquiryStatus | null {
  const allowed: InquiryStatus[] = ['対応中', '連絡待ち', '完了']
  if (value && (allowed as string[]).includes(value)) {
    return value as InquiryStatus
  }
  return null
}

export async function upsertInquiries(rows: InquiryRow[]): Promise<void> {
  // InquiryRow → Insert 型にマッピング
  const inserts: InquiryInsertRow[] = rows.map((row) => ({
    no: row.no,
    date: row.date,
    customer_id: row.customer_id,
    category: row.category,
    content: row.content,
    answer: row.answer,
    status: toInquiryStatus(row.status),
    assignee: row.assignee,
    completed_at: row.completed_at,
  }))

  // 既存データをすべて削除してから新しいデータを挿入（常に最新Excelの内容のみ保持）
  const { error: deleteError } = await supabase
    .from('inquiries')
    .delete()
    .gte('no', 0)

  if (deleteError) {
    throw new Error('既存データの削除に失敗しました。ネットワーク接続を確認してください')
  }

  // 500 件ずつバッチ分割して insert
  for (let i = 0; i < inserts.length; i += BATCH_SIZE) {
    const batch = inserts.slice(i, i + BATCH_SIZE)

    const { error } = await supabase
      .from('inquiries')
      .insert(batch)

    if (error) {
      throw new Error('データの保存に失敗しました。ネットワーク接続を確認してください')
    }
  }
}

/** inquiries テーブルの全件取得（集計はクライアントサイドで実施） */
export async function fetchInquiries(): Promise<Inquiry[]> {
  const { data, error } = await supabase
    .from('inquiries')
    .select('*')
    .order('no', { ascending: true })

  if (error) {
    throw new Error('データの取得に失敗しました。ネットワーク接続を確認してください')
  }

  return data ?? []
}
