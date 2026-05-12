'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import { useTheme } from '@/components/providers/theme-provider'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { Moon, Sun, KeyRound, CheckCircle2 } from 'lucide-react'

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme()

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [pwSaving, setPwSaving] = useState(false)
  const [pwError, setPwError] = useState<string | null>(null)
  const [pwSuccess, setPwSuccess] = useState(false)

  async function handlePasswordChange() {
    setPwError(null)
    setPwSuccess(false)

    if (!newPassword) { setPwError('新しいパスワードを入力してください'); return }
    if (newPassword.length < 6) { setPwError('パスワードは6文字以上で入力してください'); return }
    if (newPassword !== confirmPassword) { setPwError('パスワードが一致しません'); return }

    setPwSaving(true)
    try {
      // Re-authenticate with current password first
      const { data: { user } } = await supabase.auth.getUser()
      if (!user?.email) throw new Error('ユーザー情報の取得に失敗しました')

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      })
      if (signInError) { setPwError('現在のパスワードが正しくありません'); return }

      const { error } = await supabase.auth.updateUser({ password: newPassword })
      if (error) throw error

      setPwSuccess(true)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (e) {
      setPwError(e instanceof Error ? e.message : 'パスワードの変更に失敗しました')
    } finally {
      setPwSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-6 animate-up max-w-xl">
      <div>
        <h1 className="text-[22px] font-bold text-foreground tracking-tight">設定</h1>
        <p className="mt-1 text-[13.5px] text-muted-foreground">
          アカウントと画面表示の設定
        </p>
      </div>

      {/* Appearance */}
      <section className="rounded-2xl border border-black/[0.06] dark:border-white/[0.07] bg-card shadow-card p-5 flex flex-col gap-4">
        <p className="section-title">画面表示</p>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-secondary flex items-center justify-center">
              {theme === 'dark'
                ? <Moon size={16} className="text-primary" />
                : <Sun size={16} className="text-primary" />
              }
            </div>
            <div>
              <p className="text-[14px] font-medium text-foreground">ダークモード</p>
              <p className="text-[12px] text-muted-foreground">
                {theme === 'dark' ? 'ダークモード使用中' : 'ライトモード使用中'}
              </p>
            </div>
          </div>

          {/* Toggle switch */}
          <button
            role="switch"
            aria-checked={theme === 'dark'}
            onClick={toggleTheme}
            className={[
              'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent',
              'transition-colors duration-200 ease-in-out focus:outline-none',
              theme === 'dark' ? 'bg-primary' : 'bg-black/20 dark:bg-white/20',
            ].join(' ')}
          >
            <span
              className={[
                'pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-btn',
                'transform transition-transform duration-200 ease-in-out',
                theme === 'dark' ? 'translate-x-5' : 'translate-x-0',
              ].join(' ')}
            />
          </button>
        </div>
      </section>

      {/* Password */}
      <section className="rounded-2xl border border-black/[0.06] dark:border-white/[0.07] bg-card shadow-card p-5 flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <KeyRound size={14} className="text-muted-foreground" />
          <p className="section-title">パスワード変更</p>
        </div>

        {pwSuccess && (
          <div className="flex items-center gap-2 text-[13px] text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30 rounded-xl px-3.5 py-2.5">
            <CheckCircle2 size={14} strokeWidth={2} />
            パスワードを変更しました
          </div>
        )}

        {pwError && (
          <p className="text-[13px] text-destructive bg-destructive/10 rounded-xl px-3.5 py-2.5">
            {pwError}
          </p>
        )}

        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-muted-foreground">現在のパスワード</label>
            <input
              className="apple-input"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={currentPassword}
              onChange={e => setCurrentPassword(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-muted-foreground">新しいパスワード</label>
            <input
              className="apple-input"
              type="password"
              autoComplete="new-password"
              placeholder="6文字以上"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-muted-foreground">新しいパスワード（確認）</label>
            <input
              className="apple-input"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
            />
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <Button size="sm" onClick={handlePasswordChange} disabled={pwSaving}>
            {pwSaving ? <Spinner size="sm" /> : 'パスワードを変更する'}
          </Button>
        </div>
      </section>
    </div>
  )
}
