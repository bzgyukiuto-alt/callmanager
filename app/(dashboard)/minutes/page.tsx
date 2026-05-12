'use client'

import { useState } from 'react'
import { AudioUploadZone } from '@/components/features/minutes/audio-upload-zone'
import { MinutesEditor } from '@/components/features/minutes/minutes-editor'
import { MinutesList } from '@/components/features/minutes/minutes-list'
import { X } from 'lucide-react'
import type { Minutes } from '@/lib/supabase/types'

type EditorSource =
  | { type: 'new'; transcript: string; audioPath: string; meetingDate: string }
  | { type: 'edit'; minute: Minutes }
  | null

export default function MinutesPage() {
  const [editorSource, setEditorSource] = useState<EditorSource>(null)
  const [listRefreshKey, setListRefreshKey] = useState(0)

  function handleTranscribeComplete(transcript: string, audioPath: string, meetingDate: string) {
    setEditorSource({ type: 'new', transcript, audioPath, meetingDate })
  }

  function handleEdit(minute: Minutes) {
    setEditorSource({ type: 'edit', minute })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleSaved(_id: string) {
    setListRefreshKey((k) => k + 1)
  }

  return (
    <div className="flex flex-col gap-6 animate-up">
      <div>
        <h1 className="text-[22px] font-bold text-foreground tracking-tight">議事録作成</h1>
        <p className="mt-1 text-[13.5px] text-muted-foreground">
          MTG の音声ファイルをアップロードして文字起こし・議事録を生成します
        </p>
      </div>

      {/* 音声アップロード */}
      <div className="rounded-2xl border border-black/[0.06] bg-card shadow-card p-6">
        <p className="section-title mb-4">音声アップロード</p>
        <AudioUploadZone onTranscribeComplete={handleTranscribeComplete} />
      </div>

      {/* 議事録エディタ */}
      {editorSource !== null && (
        <div className="rounded-2xl border border-black/[0.06] bg-card shadow-card p-6 animate-up">
          <div className="mb-4 flex items-center justify-between">
            <p className="section-title">
              {editorSource.type === 'edit' ? '議事録を編集' : '議事録を生成・編集'}
            </p>
            <button
              onClick={() => setEditorSource(null)}
              className="h-7 w-7 flex items-center justify-center rounded-full
                bg-black/[0.05] text-muted-foreground transition-colors
                hover:bg-black/[0.09] hover:text-foreground"
            >
              <X size={13} strokeWidth={2.5} />
            </button>
          </div>

          {editorSource.type === 'new' ? (
            <MinutesEditor
              transcript={editorSource.transcript}
              audioPath={editorSource.audioPath}
              meetingDate={editorSource.meetingDate}
              onSaved={handleSaved}
            />
          ) : (
            <MinutesEditor
              transcript={editorSource.minute.transcript ?? ''}
              audioPath={editorSource.minute.audio_path ?? ''}
              meetingDate={editorSource.minute.meeting_date ?? ''}
              existing={editorSource.minute}
              onSaved={handleSaved}
            />
          )}
        </div>
      )}

      {/* 過去議事録一覧 */}
      <div className="rounded-2xl border border-black/[0.06] bg-card shadow-card p-6">
        <p className="section-title mb-4">過去の議事録</p>
        <MinutesList refreshKey={listRefreshKey} onEdit={handleEdit} />
      </div>
    </div>
  )
}
