'use client'

import { useState } from 'react'
import { UserPlus, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/toast'
import { createTrainee, updateTrainee } from '@/lib/supabase/trainees'
import type { Trainee } from '@/lib/supabase/types'

interface TraineeFormProps {
  onSaved: () => void
  existing?: Trainee
  onCancel?: () => void
}

export function TraineeForm({ onSaved, existing, onCancel }: TraineeFormProps) {
  const [name,     setName]     = useState(existing?.name      ?? '')
  const [joinedAt, setJoinedAt] = useState(existing?.joined_at ?? '')
  const [saving,   setSaving]   = useState(false)
  const { showToast } = useToast()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) { showToast('氏名を入力してください', 'error'); return }

    try {
      setSaving(true)
      const payload = {
        name:      name.trim(),
        joined_at: joinedAt || null,
      }

      if (existing) {
        await updateTrainee(existing.id, payload)
        showToast('新人情報を更新しました', 'success')
      } else {
        await createTrainee(payload)
        showToast('新人を登録しました', 'success')
        setName(''); setJoinedAt('')
      }
      onSaved()
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'エラーが発生しました', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* 氏名 */}
        <div className="flex flex-col gap-1">
          <label htmlFor="trainee-name" className="text-sm font-medium text-foreground">
            氏名 <span className="text-destructive">*</span>
          </label>
          <input
            id="trainee-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="例：山田 太郎"
            required
            className="h-10 rounded-md border border-input bg-transparent px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        {/* 入社日 */}
        <div className="flex flex-col gap-1">
          <label htmlFor="trainee-joined" className="text-sm font-medium text-foreground">
            入社日
          </label>
          <input
            id="trainee-joined"
            type="date"
            value={joinedAt}
            onChange={(e) => setJoinedAt(e.target.value)}
            className="h-10 rounded-md border border-input bg-transparent px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </div>

      <div className="flex gap-3">
        <Button type="submit" size="lg" disabled={saving} className="min-w-[140px]">
          {existing
            ? <><Pencil size={16} />{saving ? '保存中...' : '更新'}</>
            : <><UserPlus size={16} />{saving ? '登録中...' : '新人を登録'}</>
          }
        </Button>
        {onCancel && (
          <Button type="button" size="lg" variant="outline" onClick={onCancel}>
            キャンセル
          </Button>
        )}
      </div>
    </form>
  )
}
