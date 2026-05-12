'use client'

import { useEffect, useState } from 'react'
import { ProgressBar } from '@/components/ui/progress-bar'

export type TranscribePhase = 'idle' | 'uploading' | 'transcribing' | 'done' | 'error'

interface TranscribeStatusProps {
  status: TranscribePhase
}

export function TranscribeStatus({ status }: TranscribeStatusProps) {
  const [uploadProgress, setUploadProgress] = useState(0)
  const [transcribeProgress, setTranscribeProgress] = useState(0)

  // 擬似アップロード進捗（300ms ごとに +10、上限 90）
  useEffect(() => {
    if (status !== 'uploading') {
      setUploadProgress(0)
      return
    }
    setUploadProgress(10)
    const id = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) { clearInterval(id); return 90 }
        return prev + 10
      })
    }, 300)
    return () => clearInterval(id)
  }, [status])

  // 文字起こし擬似進捗（1s ごとに +3、上限 90）
  useEffect(() => {
    if (status !== 'transcribing') {
      setTranscribeProgress(0)
      return
    }
    setTranscribeProgress(10)
    const id = setInterval(() => {
      setTranscribeProgress((prev) => {
        if (prev >= 90) return 90
        return prev + 3
      })
    }, 1000)
    return () => clearInterval(id)
  }, [status])

  if (status === 'idle' || status === 'done' || status === 'error') return null

  return (
    <div className="rounded-lg border border-border bg-card px-4 py-3">
      {status === 'uploading' && (
        <ProgressBar value={uploadProgress} label="音声をアップロード中..." />
      )}
      {status === 'transcribing' && (
        <ProgressBar value={transcribeProgress} label="音声を解析中... 約30秒かかります" />
      )}
    </div>
  )
}
