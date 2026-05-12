'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  fetchEscalations,
  createEscalation,
  resolveEscalation,
  deleteEscalation,
} from '@/lib/supabase/escalations'
import type { Escalation, EscalationPriority } from '@/lib/supabase/types'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { Plus, CheckCircle2, Trash2, AlertTriangle, Clock } from 'lucide-react'

const PRIORITY_OPTIONS: EscalationPriority[] = ['高', '中', '低']

const priorityStyle: Record<EscalationPriority, string> = {
  高: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
  中: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400',
  低: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
}

const statusStyle: Record<string, string> = {
  対応中: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400',
  解決済み: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('ja-JP', {
    year: 'numeric', month: '2-digit', day: '2-digit',
  })
}

type FormState = {
  title: string
  customer_id: string
  inquiry_no: string
  description: string
  priority: EscalationPriority
  assignee: string
}

const EMPTY_FORM: FormState = {
  title: '',
  customer_id: '',
  inquiry_no: '',
  description: '',
  priority: '中',
  assignee: '',
}

export default function EscalationsPage() {
  const [items, setItems] = useState<Escalation[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [filter, setFilter] = useState<'全て' | '対応中' | '解決済み'>('対応中')
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await fetchEscalations()
      setItems(data)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = filter === '全て' ? items : items.filter(e => e.status === filter)

  async function handleCreate() {
    if (!form.title.trim()) { setError('タイトルは必須です'); return }
    setSaving(true)
    setError(null)
    try {
      await createEscalation({
        title: form.title.trim(),
        customer_id: form.customer_id.trim() || null,
        inquiry_no: form.inquiry_no ? Number(form.inquiry_no) : null,
        description: form.description.trim() || null,
        priority: form.priority,
        status: '対応中',
        assignee: form.assignee.trim() || null,
        escalated_at: new Date().toISOString(),
        resolved_at: null,
      })
      setShowModal(false)
      setForm(EMPTY_FORM)
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : '登録に失敗しました')
    } finally {
      setSaving(false)
    }
  }

  async function handleResolve(id: string) {
    await resolveEscalation(id)
    await load()
  }

  async function handleDelete(id: string) {
    if (!confirm('このエスカレ案件を削除しますか？')) return
    await deleteEscalation(id)
    await load()
  }

  return (
    <div className="flex flex-col gap-6 animate-up">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-foreground tracking-tight">エスカレ案件</h1>
          <p className="mt-1 text-[13.5px] text-muted-foreground">
            管理者が対応する顧客案件の管理
          </p>
        </div>
        <Button size="sm" onClick={() => { setShowModal(true); setError(null) }}>
          <Plus size={13} strokeWidth={2.2} />
          新規登録
        </Button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1.5">
        {(['全て', '対応中', '解決済み'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={[
              'px-3.5 py-1.5 rounded-xl text-[13px] font-medium transition-all duration-150',
              filter === tab
                ? 'bg-primary text-white shadow-btn-primary'
                : 'text-muted-foreground hover:bg-black/[0.05] dark:hover:bg-white/[0.06] hover:text-foreground',
            ].join(' ')}
          >
            {tab}
            {tab !== '全て' && (
              <span className="ml-1.5 text-[11px] opacity-80">
                ({items.filter(e => e.status === tab).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <Spinner size="md" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-black/[0.06] dark:border-white/[0.07] bg-card shadow-card p-10 text-center">
          <p className="text-[14px] text-muted-foreground">
            {filter === '対応中' ? '対応中のエスカレ案件はありません' : 'データがありません'}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map(item => (
            <div
              key={item.id}
              className="rounded-2xl border border-black/[0.06] dark:border-white/[0.07] bg-card shadow-card p-5 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap min-w-0">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold ${priorityStyle[item.priority]}`}>
                    <AlertTriangle size={10} strokeWidth={2.5} />
                    優先度: {item.priority}
                  </span>
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold ${statusStyle[item.status]}`}>
                    <Clock size={10} strokeWidth={2.5} />
                    {item.status}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {item.status === '対応中' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleResolve(item.id)}
                    >
                      <CheckCircle2 size={12} strokeWidth={2} />
                      解決済みにする
                    </Button>
                  )}
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="h-8 w-8 flex items-center justify-center rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all duration-150"
                  >
                    <Trash2 size={14} strokeWidth={1.8} />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-[14.5px] font-semibold text-foreground">{item.title}</h3>
                {item.description && (
                  <p className="mt-1 text-[13px] text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {item.description}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-muted-foreground border-t border-black/[0.05] dark:border-white/[0.05] pt-3">
                {item.customer_id && <span>顧客ID: <span className="font-medium text-foreground/80">{item.customer_id}</span></span>}
                {item.inquiry_no  && <span>問い合わせNo: <span className="font-medium text-foreground/80">#{item.inquiry_no}</span></span>}
                {item.assignee    && <span>担当: <span className="font-medium text-foreground/80">{item.assignee}</span></span>}
                <span>登録日: <span className="font-medium text-foreground/80">{formatDate(item.escalated_at)}</span></span>
                {item.resolved_at && <span>解決日: <span className="font-medium text-foreground/80">{formatDate(item.resolved_at)}</span></span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New escalation modal */}
      <Modal
        open={showModal}
        onClose={() => { setShowModal(false); setForm(EMPTY_FORM); setError(null) }}
        title="エスカレ案件 新規登録"
        hideFooter
      >
        <div className="flex flex-col gap-4">
          {error && (
            <p className="text-[13px] text-destructive bg-destructive/10 rounded-xl px-3.5 py-2.5">{error}</p>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-muted-foreground">タイトル <span className="text-destructive">*</span></label>
            <input
              className="apple-input"
              placeholder="例: 長期未解決の水漏れ案件"
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-semibold text-muted-foreground">顧客ID</label>
              <input
                className="apple-input"
                placeholder="例: C-00123"
                value={form.customer_id}
                onChange={e => setForm(f => ({ ...f, customer_id: e.target.value }))}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-semibold text-muted-foreground">問い合わせNo</label>
              <input
                className="apple-input"
                type="number"
                placeholder="例: 42"
                value={form.inquiry_no}
                onChange={e => setForm(f => ({ ...f, inquiry_no: e.target.value }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-semibold text-muted-foreground">優先度</label>
              <select
                className="apple-input"
                value={form.priority}
                onChange={e => setForm(f => ({ ...f, priority: e.target.value as EscalationPriority }))}
              >
                {PRIORITY_OPTIONS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-semibold text-muted-foreground">担当者</label>
              <input
                className="apple-input"
                placeholder="例: 山田 太郎"
                value={form.assignee}
                onChange={e => setForm(f => ({ ...f, assignee: e.target.value }))}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-muted-foreground">詳細</label>
            <textarea
              className="apple-input min-h-[90px] resize-none py-2.5 leading-relaxed"
              placeholder="エスカレの経緯や対応内容を記入"
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            />
          </div>

          <div className="flex gap-2.5 justify-end pt-1 pb-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => { setShowModal(false); setForm(EMPTY_FORM); setError(null) }}
            >
              キャンセル
            </Button>
            <Button size="sm" onClick={handleCreate} disabled={saving}>
              {saving ? <Spinner size="sm" /> : '登録する'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
