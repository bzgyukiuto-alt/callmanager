'use client'

import { useState } from 'react'
import { FileDropzone } from '@/components/ui/file-dropzone'
import { Spinner } from '@/components/ui/spinner'
import { useToast } from '@/components/ui/toast'
import { parseInquiries } from '@/lib/excel/parse-inquiries'
import { upsertInquiries } from '@/lib/supabase/inquiries'

interface UploadZoneProps {
  /** アップロード完了後にダッシュボードデータ再取得を促すコールバック */
  onUploadComplete: () => void
}

type UploadPhase = 'idle' | 'parsing' | 'saving'

export function UploadZone({ onUploadComplete }: UploadZoneProps) {
  const [phase, setPhase] = useState<UploadPhase>('idle')
  const { showToast } = useToast()

  const isProcessing = phase !== 'idle'

  async function handleFileSelect(file: File) {
    // 拡張子チェック
    if (!file.name.toLowerCase().endsWith('.xlsx')) {
      showToast('.xlsx ファイルを選択してください', 'error')
      return
    }

    // MIMEタイプチェック（ドロップ時はMIMEが空の場合もあるため空文字は許容）
    const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    if (file.type && file.type !== XLSX_MIME) {
      showToast('正しいExcelファイル（.xlsx）を選択してください', 'error')
      return
    }

    // ファイルサイズ上限: 10 MB
    const MAX_SIZE_MB = 10
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      showToast(`ファイルサイズは${MAX_SIZE_MB}MB以内にしてください`, 'error')
      return
    }

    try {
      // 1. Excel パース
      setPhase('parsing')
      const rows = await parseInquiries(file)

      // 2. Supabase 保存
      setPhase('saving')
      await upsertInquiries(rows)

      // 3. 完了通知
      showToast(`✓ ${rows.length}件のデータを保存しました`, 'success')
      onUploadComplete()
    } catch (err) {
      const message = err instanceof Error ? err.message : 'エラーが発生しました。もう一度お試しください'
      showToast(message, 'error')
    } finally {
      setPhase('idle')
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <FileDropzone
        accept=".xlsx"
        onFileSelect={handleFileSelect}
        disabled={isProcessing}
        label="Excelファイル（.xlsx）をドロップ、またはクリックして選択"
      />

      {isProcessing && (
        <div className="flex items-center justify-center gap-3 rounded-lg border border-border bg-card px-4 py-3">
          <Spinner size="sm" />
          <p className="text-sm text-muted-foreground">
            {phase === 'parsing' ? 'Excelを解析中...' : 'Supabaseに保存中...'}
          </p>
        </div>
      )}
    </div>
  )
}
