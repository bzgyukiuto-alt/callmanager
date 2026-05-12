'use client'

/**
 * FileDropzone
 *
 * Props:
 *   accept:          string      許可する拡張子・MIME（例: '.xlsx,.mp3,.m4a'）
 *   onFileSelect:    (file: File) => void
 *   label?:          string      ドロップゾーン内の説明テキスト
 *   disabled?:       boolean
 *   className?:      string
 */
import { useCallback, useRef, useState, type DragEvent, type ChangeEvent } from 'react'

interface FileDropzoneProps {
  accept: string
  onFileSelect: (file: File) => void
  label?: string
  disabled?: boolean
  className?: string
}

export function FileDropzone({
  accept,
  onFileSelect,
  label = 'ファイルをドロップ、またはクリックして選択',
  disabled = false,
  className = '',
}: FileDropzoneProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    if (!disabled) setIsDragOver(true)
  }, [disabled])

  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragOver(false)
    if (disabled) return
    const file = e.dataTransfer.files[0]
    if (file) onFileSelect(file)
  }, [disabled, onFileSelect])

  const handleClick = useCallback(() => {
    if (!disabled) inputRef.current?.click()
  }, [disabled])

  const handleChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) onFileSelect(file)
    // 同一ファイルを再選択できるようリセット
    e.target.value = ''
  }, [onFileSelect])

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleClick() }}
      className={[
        'flex flex-col items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed',
        'cursor-pointer px-6 py-12 text-center transition-all duration-150',
        'focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40',
        isDragOver
          ? 'border-primary bg-primary/6 text-primary scale-[1.01]'
          : 'border-border/70 text-muted-foreground hover:border-primary/50 hover:bg-primary/[0.02] hover:text-primary',
        disabled ? 'pointer-events-none opacity-40' : '',
        className,
      ].join(' ')}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-10 w-10"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
        />
      </svg>
      <p className="text-[14px] font-medium">{label}</p>
      <p className="text-[12px] opacity-60">{accept.replace(/,/g, ' / ')}</p>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={handleChange}
        disabled={disabled}
      />
    </div>
  )
}
