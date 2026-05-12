'use client'

import { useState, useEffect, useCallback } from 'react'
import { UploadZone } from '@/components/features/inquiries/upload-zone'
import { SummaryCards } from '@/components/features/inquiries/summary-cards'
import { StatusChart } from '@/components/features/inquiries/status-chart'
import { AssigneeChart } from '@/components/features/inquiries/assignee-chart'
import { CategoryChart } from '@/components/features/inquiries/category-chart'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { Download } from 'lucide-react'
import { fetchInquiries } from '@/lib/supabase/inquiries'
import type { Inquiry } from '@/lib/supabase/types'

const CATEGORIES = ['出水不良', '水漏れ', '味', 'エラー', '異物', '異音', 'アプリ', 'その他']

function downloadCsv(inquiries: Inquiry[]) {
  const total = inquiries.length
  const rows: string[][] = [
    ['カテゴリ', '件数', '割合(%)'],
    ...CATEGORIES.map((cat) => {
      const count = inquiries.filter((r) => r.category === cat).length
      const pct = total === 0 ? '0.0' : ((count / total) * 100).toFixed(1)
      return [cat, String(count), pct]
    }),
  ]
  const csv = rows.map((r) => r.join(',')).join('\n')
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `inquiry-summary_${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export default function InquiriesPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [loading, setLoading] = useState(true)

  const loadInquiries = useCallback(async () => {
    setLoading(true)
    try {
      const data = await fetchInquiries()
      setInquiries(data)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadInquiries() }, [loadInquiries])

  const hasData = inquiries.length > 0

  return (
    <div className="flex flex-col gap-6 animate-up">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-foreground tracking-tight">問い合わせ管理</h1>
          <p className="mt-1 text-[13.5px] text-muted-foreground">
            Excelファイルをアップロードして問い合わせデータを取り込みます
          </p>
        </div>
        {hasData && (
          <Button variant="outline" size="sm" onClick={() => downloadCsv(inquiries)}>
            <Download size={13} strokeWidth={2} />
            CSVでダウンロード
          </Button>
        )}
      </div>

      {/* Upload zone */}
      <div className="rounded-2xl border border-black/[0.06] bg-card shadow-card p-6">
        <p className="section-title mb-4">データアップロード</p>
        <UploadZone onUploadComplete={loadInquiries} />
      </div>

      {/* Empty state */}
      {!loading && !hasData && (
        <div className="rounded-2xl border border-black/[0.06] bg-card shadow-card p-10 text-center">
          <p className="text-[14px] text-muted-foreground">
            データがありません。Excelをアップロードしてください
          </p>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-28 rounded-2xl border border-black/[0.05] bg-card shadow-card
                flex items-center justify-center">
                <Spinner size="sm" />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[0, 1].map((i) => (
              <div key={i} className="h-52 rounded-2xl border border-black/[0.05] bg-card shadow-card
                flex items-center justify-center">
                <Spinner size="sm" />
              </div>
            ))}
          </div>
          <div className="h-72 rounded-2xl border border-black/[0.05] bg-card shadow-card
            flex items-center justify-center">
            <Spinner size="sm" />
          </div>
        </div>
      )}

      {/* Dashboard */}
      {!loading && hasData && (
        <>
          <SummaryCards inquiries={inquiries} />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <StatusChart inquiries={inquiries} />
            <AssigneeChart inquiries={inquiries} />
          </div>
          <CategoryChart inquiries={inquiries} />
        </>
      )}
    </div>
  )
}
