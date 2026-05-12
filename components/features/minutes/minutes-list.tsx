'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { Modal } from '@/components/ui/modal'
import { useToast } from '@/components/ui/toast'
import { fetchMinutes, deleteMinute } from '@/lib/supabase/minutes'
import type { Minutes } from '@/lib/supabase/types'

interface MinutesListProps {
  /** 保存後にリストを再取得するためのカウンタ */
  refreshKey: number
  onEdit: (minute: Minutes) => void
}

export function MinutesList({ refreshKey, onEdit }: MinutesListProps) {
  const [minutes, setMinutes] = useState<Minutes[]>([])
  const [loading, setLoading] = useState(true)
  const [titleFilter, setTitleFilter] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<Minutes | null>(null)
  const { showToast } = useToast()

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    fetchMinutes()
      .then((data) => { if (!cancelled) setMinutes(data) })
      .catch(() => { if (!cancelled) showToast('議事録の取得に失敗しました', 'error') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey])

  async function handleDelete() {
    if (!deleteTarget) return
    try {
      await deleteMinute(deleteTarget.id)
      setMinutes((prev) => prev.filter((m) => m.id !== deleteTarget.id))
      showToast('議事録を削除しました', 'success')
    } catch {
      showToast('削除に失敗しました', 'error')
    } finally {
      setDeleteTarget(null)
    }
  }

  const filtered = minutes.filter((m) => {
    const matchTitle = titleFilter === '' || m.title.toLowerCase().includes(titleFilter.toLowerCase())
    const matchDate = dateFilter === '' || m.meeting_date === dateFilter
    return matchTitle && matchDate
  })

  return (
    <>
      <div className="flex flex-col gap-4">
        {/* フィルター */}
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="filter-title" className="text-xs text-muted-foreground">
              タイトルで絞り込む
            </label>
            <input
              id="filter-title"
              type="text"
              placeholder="キーワードを入力"
              value={titleFilter}
              onChange={(e) => setTitleFilter(e.target.value)}
              className={[
                'h-9 w-56 rounded-md border border-input bg-transparent px-3',
                'text-sm text-foreground placeholder:text-muted-foreground',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              ].join(' ')}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="filter-date" className="text-xs text-muted-foreground">
              日付で絞り込む
            </label>
            <input
              id="filter-date"
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className={[
                'h-9 w-40 rounded-md border border-input bg-transparent px-3',
                'text-sm text-foreground',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              ].join(' ')}
            />
          </div>
          {(titleFilter || dateFilter) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { setTitleFilter(''); setDateFilter('') }}
            >
              クリア
            </Button>
          )}
        </div>

        {/* テーブル */}
        <Card>
          {loading ? (
            <div className="flex items-center justify-center py-10">
              <Spinner size="sm" />
            </div>
          ) : filtered.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              {minutes.length === 0
                ? '議事録がまだありません。音声をアップロードして生成してください。'
                : '条件に一致する議事録がありません。'}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground">
                    <th className="px-4 py-3 font-medium">タイトル</th>
                    <th className="px-4 py-3 font-medium">MTG 日付</th>
                    <th className="px-4 py-3 font-medium">作成日時</th>
                    <th className="px-4 py-3 font-medium">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((m) => (
                    <tr
                      key={m.id}
                      className="cursor-pointer border-b border-border last:border-0 hover:bg-accent/50 transition-colors"
                      onClick={() => onEdit(m)}
                    >
                      <td className="px-4 py-3 font-medium text-foreground">{m.title}</td>
                      <td className="px-4 py-3 text-muted-foreground">{m.meeting_date ?? '—'}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {new Date(m.created_at).toLocaleDateString('ja-JP')}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onEdit(m)}
                          >
                            編集
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            onClick={() => setDeleteTarget(m)}
                          >
                            削除
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      {/* 削除確認モーダル */}
      <Modal
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title="議事録を削除しますか？"
        description={`「${deleteTarget?.title}」を削除します。この操作は取り消せません。`}
        confirmLabel="削除"
        cancelLabel="キャンセル"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </>
  )
}
