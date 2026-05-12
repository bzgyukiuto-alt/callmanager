'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

const MAX_ATTEMPTS = 5
const LOCKOUT_SECONDS = 30

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [failCount, setFailCount] = useState(0)
  const [lockoutRemaining, setLockoutRemaining] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const isLocked = lockoutRemaining > 0

  useEffect(() => {
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [])

  function startLockout() {
    setLockoutRemaining(LOCKOUT_SECONDS)
    timerRef.current = setInterval(() => {
      setLockoutRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!)
          timerRef.current = null
          setFailCount(0)
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (isLocked) return

    setLoading(true)
    setErrorMessage(null)

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      const nextCount = failCount + 1
      setFailCount(nextCount)
      if (nextCount >= MAX_ATTEMPTS) {
        setErrorMessage(`ログイン試行が${MAX_ATTEMPTS}回失敗しました。${LOCKOUT_SECONDS}秒後に再試行してください`)
        startLockout()
      } else {
        setErrorMessage(`メールアドレスまたはパスワードが正しくありません（${nextCount}/${MAX_ATTEMPTS}回）`)
      }
      setLoading(false)
      return
    }

    router.push('/dashboard')
  }

  return (
    <div className="animate-up">
      {/* App icon */}
      <div className="flex justify-center mb-7">
        <div className="h-16 w-16 rounded-[22px] bg-primary flex items-center justify-center shadow-btn-primary">
          <svg viewBox="0 0 20 20" fill="none" className="h-9 w-9">
            <path d="M4 5.5h12M4 10h9M4 14.5h6" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
          </svg>
        </div>
      </div>

      {/* Title */}
      <div className="text-center mb-7">
        <h1 className="text-[26px] font-bold text-foreground tracking-tight">
          コールセンター管理
        </h1>
        <p className="mt-1.5 text-[14px] text-muted-foreground">
          アカウントにサインインしてください
        </p>
      </div>

      {/* Card */}
      <div className="rounded-3xl border border-black/[0.06] bg-card/80 shadow-card-md
        backdrop-blur-xl p-7">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-[13px] font-medium text-foreground/80">
              メールアドレス
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              className="apple-input"
              placeholder="example@company.com"
            />
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-[13px] font-medium text-foreground/80">
              パスワード
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              className="apple-input"
              placeholder="••••••••"
            />
          </div>

          {errorMessage && (
            <div className="rounded-xl bg-destructive/8 border border-destructive/20 px-4 py-2.5">
              <p role="alert" className="text-[13px] text-destructive font-medium">
                {errorMessage}
              </p>
            </div>
          )}

          <Button type="submit" disabled={loading || isLocked} size="lg" className="w-full mt-1 rounded-2xl h-11">
            {loading ? (
              <>
                <Spinner size="sm" className="mr-2" />
                サインイン中…
              </>
            ) : isLocked ? (
              `再試行まで ${lockoutRemaining}秒`
            ) : (
              'サインイン'
            )}
          </Button>
        </form>
      </div>
    </div>
  )
}
