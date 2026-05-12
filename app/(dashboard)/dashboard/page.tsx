'use client'

import { useState, useEffect } from 'react'
import { fetchInquiries } from '@/lib/supabase/inquiries'
import { fetchEscalations } from '@/lib/supabase/escalations'
import type { Inquiry } from '@/lib/supabase/types'
import type { Escalation } from '@/lib/supabase/types'
import { Spinner } from '@/components/ui/spinner'
import { AlertTriangle, Clock, PhoneCall, CheckCircle2 } from 'lucide-react'
import Link from 'next/link'

type StatCardProps = {
  label: string
  value: number | string
  sub?: string
  color: string
  icon: React.ReactNode
  href?: string
}

function StatCard({ label, value, sub, color, icon, href }: StatCardProps) {
  const inner = (
    <div className={`rounded-2xl border border-black/[0.06] dark:border-white/[0.07] bg-card shadow-card p-5 flex items-start justify-between gap-4 transition-all duration-150 ${href ? 'hover:shadow-card-md cursor-pointer' : ''}`}>
      <div>
        <p className="text-[12px] font-semibold uppercase tracking-widest text-muted-foreground mb-1.5">
          {label}
        </p>
        <p className="text-[32px] font-bold leading-none text-foreground">{value}</p>
        {sub && <p className="mt-1.5 text-[12px] text-muted-foreground">{sub}</p>}
      </div>
      <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
        {icon}
      </div>
    </div>
  )
  return href ? <Link href={href}>{inner}</Link> : inner
}

export default function DashboardPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [escalations, setEscalations] = useState<Escalation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([fetchInquiries(), fetchEscalations()])
      .then(([inq, esc]) => {
        setInquiries(inq)
        setEscalations(esc)
      })
      .finally(() => setLoading(false))
  }, [])

  const active   = inquiries.filter(i => i.status === '対応中').length
  const waiting  = inquiries.filter(i => i.status === '連絡待ち').length
  const done     = inquiries.filter(i => i.status === '完了').length
  const escalOpen = escalations.filter(e => e.status === '対応中').length

  const today = new Date().toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })

  return (
    <div className="flex flex-col gap-6 animate-up">
      {/* Header */}
      <div>
        <h1 className="text-[22px] font-bold text-foreground tracking-tight">ダッシュボード</h1>
        <p className="mt-1 text-[13.5px] text-muted-foreground">{today}</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[0, 1, 2, 3].map(i => (
            <div key={i} className="h-28 rounded-2xl border border-black/[0.05] dark:border-white/[0.06] bg-card shadow-card flex items-center justify-center">
              <Spinner size="sm" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard
            label="対応中"
            value={active}
            sub="件の案件"
            color="bg-orange-100 dark:bg-orange-900/30"
            icon={<PhoneCall size={18} className="text-orange-500" />}
            href="/inquiries"
          />
          <StatCard
            label="連絡待ち"
            value={waiting}
            sub="件の案件"
            color="bg-blue-100 dark:bg-blue-900/30"
            icon={<Clock size={18} className="text-blue-500" />}
            href="/inquiries"
          />
          <StatCard
            label="完了"
            value={done}
            sub="件の案件"
            color="bg-green-100 dark:bg-green-900/30"
            icon={<CheckCircle2 size={18} className="text-green-500" />}
            href="/inquiries"
          />
          <StatCard
            label="エスカレ対応中"
            value={escalOpen}
            sub="件の案件"
            color="bg-red-100 dark:bg-red-900/30"
            icon={<AlertTriangle size={18} className="text-red-500" />}
            href="/escalations"
          />
        </div>
      )}

      {/* Quick links */}
      {!loading && (
        <div className="rounded-2xl border border-black/[0.06] dark:border-white/[0.07] bg-card shadow-card p-5">
          <p className="section-title mb-4">クイックアクセス</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {[
              { label: '問い合わせ管理', href: '/inquiries', desc: 'Excelアップロード・集計' },
              { label: 'エスカレ案件', href: '/escalations', desc: '管理者対応案件の管理' },
              { label: '議事録作成', href: '/minutes', desc: 'AI自動生成・編集' },
            ].map(({ label, href, desc }) => (
              <Link
                key={href}
                href={href}
                className="group flex flex-col gap-0.5 rounded-xl border border-black/[0.06] dark:border-white/[0.07] px-4 py-3.5 transition-all duration-150 hover:border-primary/30 hover:bg-accent/30"
              >
                <span className="text-[13.5px] font-semibold text-foreground group-hover:text-primary transition-colors">{label}</span>
                <span className="text-[12px] text-muted-foreground">{desc}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
