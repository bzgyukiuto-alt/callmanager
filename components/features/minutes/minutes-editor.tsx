'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { useToast } from '@/components/ui/toast'
import { generateMinutes } from '@/lib/api/generate-minutes'
import { saveMinute, updateMinute } from '@/lib/supabase/minutes'
import { exportToDocx } from '@/lib/export/docx'
import type { Minutes } from '@/lib/supabase/types'

type Status = 'idle' | 'generating' | 'editing' | 'saving'

interface MinutesEditorProps {
  transcript: string
  audioPath: string
  meetingDate: string
  onSaved: (id: string) => void
  /** 既存議事録を編集する場合に渡す */
  existing?: Minutes
}

export function MinutesEditor({
  transcript,
  audioPath,
  meetingDate,
  onSaved,
  existing,
}: MinutesEditorProps) {
  const defaultTitle = existing?.title ?? `${meetingDate} MTG 議事録`
  const [status, setStatus] = useState<Status>(existing ? 'editing' : 'idle')
  const [title, setTitle] = useState(defaultTitle)
  const [body, setBody] = useState(existing?.body ?? '')
  const [minuteId, setMinuteId] = useState<string | null>(existing?.id ?? null)
  const { showToast } = useToast()

  const isProcessing = status === 'generating' || status === 'saving'

  async function handleGenerate() {
    if (!transcript) return
    try {
      setStatus('generating')
      const result = await generateMinutes(transcript)
      setBody(result)
      setStatus('editing')
    } catch (err) {
      setStatus('idle')
      const message = err instanceof Error ? err.message : 'エラーが発生しました'
      showToast(message, 'error')
    }
  }

  async function handleSave() {
    if (!title.trim() || !body.trim()) {
      showToast('タイトルと本文を入力してください', 'error')
      return
    }
    try {
      setStatus('saving')
      if (minuteId) {
        await updateMinute(minuteId, {
          title,
          body,
          meeting_date: meetingDate || null,
          transcript: transcript || null,
          audio_path: audioPath || null,
        })
        showToast('議事録を保存しました', 'success')
        onSaved(minuteId)
      } else {
        const row = await saveMinute({
          title,
          body,
          meeting_date: meetingDate || null,
          transcript: transcript || null,
          audio_path: audioPath || null,
        })
        setMinuteId(row.id)
        showToast('議事録を保存しました', 'success')
        onSaved(row.id)
      }
      setStatus('editing')
    } catch (err) {
      setStatus('editing')
      const message = err instanceof Error ? err.message : 'エラーが発生しました'
      showToast(message, 'error')
    }
  }

  async function handleExportDocx() {
    try {
      await exportToDocx(title || 'minutes', body)
    } catch {
      showToast('Word ファイルの生成に失敗しました', 'error')
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* idle: 生成ボタン */}
      {status === 'idle' && (
        <div className="flex flex-col items-start gap-2">
          <p className="text-sm text-muted-foreground">
            文字起こし完了。「議事録を生成」ボタンで Claude が議事録を作成します。
          </p>
          <Button onClick={handleGenerate} disabled={!transcript}>
            議事録を生成
          </Button>
        </div>
      )}

      {/* generating: ローディング */}
      {status === 'generating' && (
        <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3">
          <Spinner size="sm" />
          <p className="text-sm text-muted-foreground">議事録を生成中...</p>
        </div>
      )}

      {/* editing / saving: フォーム */}
      {(status === 'editing' || status === 'saving') && (
        <div className="flex flex-col gap-3">
          {/* タイトル */}
          <div className="flex flex-col gap-1">
            <label htmlFor="minutes-title" className="text-sm font-medium text-foreground">
              タイトル
            </label>
            <input
              id="minutes-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isProcessing}
              className={[
                'h-10 w-full rounded-md border border-input bg-transparent px-3',
                'text-sm text-foreground',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                'disabled:opacity-50',
              ].join(' ')}
            />
          </div>

          {/* 本文エディタ */}
          <div className="flex flex-col gap-1">
            <label htmlFor="minutes-body" className="text-sm font-medium text-foreground">
              本文（Markdown）
            </label>
            <textarea
              id="minutes-body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              disabled={isProcessing}
              rows={20}
              className={[
                'w-full rounded-md border border-input bg-transparent px-3 py-2',
                'font-mono text-sm text-foreground',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                'disabled:opacity-50 resize-y',
              ].join(' ')}
            />
          </div>

          {/* アクションボタン */}
          <div className="flex items-center gap-2">
            <Button onClick={handleSave} disabled={isProcessing}>
              {status === 'saving' ? (
                <span className="flex items-center gap-2">
                  <Spinner size="sm" />
                  保存中...
                </span>
              ) : (
                '保存'
              )}
            </Button>
            <Button
              variant="outline"
              onClick={handleExportDocx}
              disabled={isProcessing || !body}
            >
              Word でダウンロード
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
