'use client'

import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
import { LogOut } from 'lucide-react'

export function Header() {
  const router = useRouter()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <header className="h-14 shrink-0 sticky top-0 z-40 flex items-center justify-between px-5
      glass border-b border-black/[0.06] shadow-header">
      {/* Brand */}
      <div className="flex items-center gap-2.5">
        <div className="h-7 w-7 rounded-[9px] bg-primary flex items-center justify-center shadow-btn-primary">
          <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4">
            <path d="M3 4h10M3 8h7M3 12h5" stroke="white" strokeWidth="1.6" strokeLinecap="round"/>
          </svg>
        </div>
        <span className="text-[15px] font-semibold text-foreground tracking-tight">
          コールセンター管理
        </span>
      </div>

      {/* Sign out */}
      <button
        onClick={handleSignOut}
        className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground
          font-medium px-3 py-1.5 rounded-xl transition-all duration-150
          hover:bg-black/[0.05] hover:text-foreground active:scale-95"
      >
        <LogOut size={13} strokeWidth={2} />
        ログアウト
      </button>
    </header>
  )
}
