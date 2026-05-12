'use client'

import { useState, useRef } from 'react'
import type { EmailMode } from '@/app/api/email/route'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { Wand2, Copy, CheckCheck, RotateCcw } from 'lucide-react'

const MODES: { value: EmailMode; label: string; description: string }[] = [
  { value: '丁寧文', label: '丁寧文', description: '状況に合った丁寧な返答メール' },
  { value: '謝罪文', label: '謝罪文', description: 'お客様への誠実なお詫びメール' },
  { value: '添削',   label: '添削',   description: '既存のメール文を校正・改善' },
]

export default function EmailPage() {
  const [mode, setMode] = useState<EmailMode>('丁寧文')
  const [situation, setSituation] = useState('')
  const [draft, setDraft]     = useState('')
  const [output, setOutput]   = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState<string | null>(null)
  const [copied, setCopied]   = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  async function handleGenerate() {
    setError(null)
    setOutput('')
    setLoading(true)

    const abort = new AbortController()
    abortRef.current = abort

    try {
      const res = await fetch('/api/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, situation, draft }),
        signal: abort.signal,
      })

      if (!res.ok) {
        const { error: msg } = await res.json()
        setError(msg ?? '生成に失敗しました')
        return
      }

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let accumulated = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        accumulated += decoder.decode(value, { stream: true })
        setOutput(accumulated)
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') {
        setError('生成中にエラーが発生しました')
      }
    } finally {
      setLoading(false)
      abortRef.current = null
    }
  }

  function handleStop() {
    abortRef.current?.abort()
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleReset() {
    abortRef.current?.abort()
    setOutput('')
    setError(null)
    setSituation('')
    setDraft('')
  }

  return (
    <div className="flex flex-col gap-6 animate-up">
      {/* Header */}
      <div>
        <h1 className="text-[22px] font-bold text-foreground tracking-tight">メール文生成</h1>
        <p className="mt-1 text-[13.5px] text-muted-foreground">
          AI が顧客向けの丁寧文・謝罪文を生成、または既存文を添削します
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left: Input */}
        <div className="flex flex-col gap-5">
          {/* Mode selector */}
          <div className="rounded-2xl border border-black/[0.06] dark:border-white/[0.07] bg-card shadow-card p-5 flex flex-col gap-3">
            <p className="section-title">生成モード</p>
            <div className="flex flex-col gap-2">
              {MODES.map(m => (
                <button
                  key={m.value}
                  onClick={() => setMode(m.value)}
                  className={[
                    'flex items-start gap-3 rounded-xl border px-4 py-3 text-left transition-all duration-150',
                    mode === m.value
                      ? 'border-primary/40 bg-accent/40 dark:bg-accent/20'
                      : 'border-black/[0.06] dark:border-white/[0.07] hover:border-primary/20 hover:bg-accent/20',
                  ].join(' ')}
                >
                  <span className={[
                    'mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 transition-colors',
                    mode === m.value
                      ? 'border-primary bg-primary'
                      : 'border-border',
                  ].join(' ')} />
                  <div>
                    <p className={`text-[13.5px] font-semibold ${mode === m.value ? 'text-primary' : 'text-foreground'}`}>
                      {m.label}
                    </p>
                    <p className="text-[12px] text-muted-foreground mt-0.5">{m.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* 添削: draft input */}
          {mode === '添削' && (
            <div className="rounded-2xl border border-black/[0.06] dark:border-white/[0.07] bg-card shadow-card p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <p className="section-title">添削するメール文 <span className="text-destructive">*</span></p>
                <span className={`text-[11px] ${draft.length > 3000 ? 'text-destructive' : 'text-muted-foreground'}`}>
                  {draft.length} / 3000
                </span>
              </div>
              <textarea
                className="apple-input min-h-[140px] resize-y py-2.5 leading-relaxed"
                placeholder="ここに添削したいメール文を貼り付けてください"
                value={draft}
                onChange={e => setDraft(e.target.value)}
                maxLength={3000}
              />
            </div>
          )}

          {/* Situation input */}
          <div className="rounded-2xl border border-black/[0.06] dark:border-white/[0.07] bg-card shadow-card p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <p className="section-title">
                {mode === '添削' ? '追加の指示・状況（任意）' : '状況・内容'}
                {mode !== '添削' && <span className="text-destructive ml-1">*</span>}
              </p>
              <span className={`text-[11px] ${situation.length > 1000 ? 'text-destructive' : 'text-muted-foreground'}`}>
                {situation.length} / 1000
              </span>
            </div>
            <textarea
              className="apple-input min-h-[120px] resize-y py-2.5 leading-relaxed"
              placeholder={
                mode === '丁寧文'
                  ? '例: 製品の修理が完了し、返送する旨をお客様に伝えたい。'
                  : mode === '謝罪文'
                  ? '例: 配送遅延が発生し、お客様にご不便をおかけした。'
                  : '例: より簡潔にしてほしい。フォーマルなトーンに統一してほしい。'
              }
              value={situation}
              onChange={e => setSituation(e.target.value)}
              maxLength={1000}
            />
          </div>

          {/* Action buttons */}
          <div className="flex gap-2.5">
            {loading ? (
              <Button variant="outline" size="sm" onClick={handleStop} className="flex-1">
                生成を停止
              </Button>
            ) : (
              <Button size="sm" onClick={handleGenerate} className="flex-1" disabled={loading}>
                <Wand2 size={13} strokeWidth={2} />
                {mode === '添削' ? 'メール文を添削する' : 'メール文を生成する'}
              </Button>
            )}
            {(output || error) && (
              <Button variant="outline" size="sm" onClick={handleReset}>
                <RotateCcw size={13} strokeWidth={2} />
                リセット
              </Button>
            )}
          </div>
        </div>

        {/* Right: Output */}
        <div className="flex flex-col gap-3">
          <div className="rounded-2xl border border-black/[0.06] dark:border-white/[0.07] bg-card shadow-card p-5 flex flex-col gap-3 min-h-[400px]">
            <div className="flex items-center justify-between">
              <p className="section-title">生成結果</p>
              {output && !loading && (
                <button
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted-foreground
                    hover:text-foreground transition-colors px-2.5 py-1 rounded-lg hover:bg-black/[0.04] dark:hover:bg-white/[0.05]"
                >
                  {copied
                    ? <><CheckCheck size={12} className="text-green-500" />コピー済み</>
                    : <><Copy size={12} />コピー</>
                  }
                </button>
              )}
            </div>

            {error && (
              <p className="text-[13px] text-destructive bg-destructive/10 rounded-xl px-3.5 py-2.5">
                {error}
              </p>
            )}

            {!output && !loading && !error && (
              <div className="flex-1 flex items-center justify-center">
                <p className="text-[13.5px] text-muted-foreground text-center leading-relaxed">
                  左のフォームに入力して<br />「生成する」を押してください
                </p>
              </div>
            )}

            {loading && !output && (
              <div className="flex-1 flex items-center justify-center gap-2">
                <Spinner size="sm" />
                <span className="text-[13px] text-muted-foreground">生成中...</span>
              </div>
            )}

            {output && (
              <div className="relative">
                <pre className="text-[13.5px] text-foreground leading-relaxed whitespace-pre-wrap font-[inherit]">
                  {output}
                </pre>
                {loading && (
                  <span className="inline-block h-4 w-0.5 bg-primary animate-pulse ml-0.5 align-middle" />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
