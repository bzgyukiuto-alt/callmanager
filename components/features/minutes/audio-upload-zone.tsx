'use client'

import { useState } from 'react'
import { FileDropzone } from '@/components/ui/file-dropzone'
import { TranscribeStatus, type TranscribePhase } from './transcribe-status'
import { useToast } from '@/components/ui/toast'
import { uploadAudioFile } from '@/lib/supabase/storage'
import { transcribeAudio } from '@/lib/api/transcribe'

interface AudioUploadZoneProps {
  onTranscribeComplete: (transcript: string, audioPath: string, meetingDate: string) => void
}

export function AudioUploadZone({ onTranscribeComplete }: AudioUploadZoneProps) {
  const today = new Date().toISOString().slice(0, 10)
  const [meetingDate, setMeetingDate] = useState(today)
  const [status, setStatus] = useState<TranscribePhase>('idle')
  const { showToast } = useToast()

  const isProcessing = status === 'uploading' || status === 'transcribing'

  async function handleFileSelect(file: File) {
    const ext = file.name.toLowerCase().split('.').pop()
    if (ext !== 'mp3' && ext !== 'm4a') {
      showToast('MP3 または M4A ファイルを選択してください', 'error')
      return
    }

    // MIMEタイプチェック（ドロップ時は空の場合もあるため空文字は許容）
    const ALLOWED_MIME = ['audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/m4a']
    if (file.type && !ALLOWED_MIME.includes(file.type)) {
      showToast('正しい音声ファイル（MP3/M4A）を選択してください', 'error')
      return
    }

    try {
      // 1. Storage アップロード
      setStatus('uploading')
      const { path } = await uploadAudioFile(file, meetingDate)

      // 2. Whisper 文字起こし
      setStatus('transcribing')
      const transcript = await transcribeAudio(path)

      // 3. 完了
      setStatus('done')
      showToast('文字起こしが完了しました', 'success')
      onTranscribeComplete(transcript, path, meetingDate)
    } catch (err) {
      setStatus('error')
      const message =
        err instanceof Error ? err.message : 'エラーが発生しました。もう一度お試しください'
      showToast(message, 'error')
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* MTG 日付入力 */}
      <div className="flex flex-col gap-1">
        <label htmlFor="meeting-date" className="text-sm font-medium text-foreground">
          MTG 日付
        </label>
        <input
          id="meeting-date"
          type="date"
          value={meetingDate}
          onChange={(e) => setMeetingDate(e.target.value)}
          disabled={isProcessing}
          className={[
            'h-10 w-48 rounded-md border border-input bg-transparent px-3',
            'text-sm text-foreground',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            'disabled:opacity-50',
          ].join(' ')}
        />
      </div>

      {/* ファイルドロップゾーン */}
      <FileDropzone
        accept=".mp3,.m4a"
        onFileSelect={handleFileSelect}
        disabled={isProcessing}
        label="音声ファイル（MP3/M4A）をドロップ、またはクリックして選択"
      />

      {/* 処理状態表示 */}
      <TranscribeStatus status={status} />
    </div>
  )
}
