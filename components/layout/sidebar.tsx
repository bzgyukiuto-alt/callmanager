'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BarChart2, FileText, Users, LayoutDashboard, AlertTriangle, Settings, Mail } from 'lucide-react'

const mainNavItems = [
  { label: 'ダッシュボード', href: '/dashboard',    icon: LayoutDashboard },
  { label: '問い合わせ管理', href: '/inquiries',     icon: BarChart2 },
  { label: 'エスカレ案件',   href: '/escalations',  icon: AlertTriangle },
  { label: 'メール文生成',   href: '/email',         icon: Mail },
  { label: '議事録作成',     href: '/minutes',      icon: FileText },
  { label: '新人習熟度',     href: '/trainees',     icon: Users },
]

const bottomNavItems = [
  { label: '設定', href: '/settings', icon: Settings },
]

function NavLink({ href, label, icon: Icon, isActive }: {
  href: string
  label: string
  icon: React.ElementType
  isActive: boolean
}) {
  return (
    <Link
      href={href}
      className={[
        'group flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13.5px] font-medium',
        'transition-all duration-150',
        isActive
          ? 'bg-primary text-white shadow-btn-primary'
          : 'text-foreground/70 hover:bg-black/[0.05] dark:hover:bg-white/[0.06] hover:text-foreground',
      ].join(' ')}
    >
      <Icon
        size={15}
        strokeWidth={isActive ? 2.2 : 1.8}
        className={isActive ? 'text-white' : 'text-foreground/50 group-hover:text-foreground/80'}
      />
      <span>{label}</span>
    </Link>
  )
}

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-[220px] shrink-0 sidebar-glass border-r border-black/[0.06] dark:border-white/[0.06] flex flex-col py-3">
      <nav className="flex flex-1 flex-col gap-0.5 px-2.5">
        {mainNavItems.map(({ label, href, icon }) => (
          <NavLink
            key={href}
            href={href}
            label={label}
            icon={icon}
            isActive={pathname === href || pathname.startsWith(href + '/')}
          />
        ))}
      </nav>

      <div className="px-2.5 pb-1">
        <div className="my-2 border-t border-black/[0.06] dark:border-white/[0.06]" />
        {bottomNavItems.map(({ label, href, icon }) => (
          <NavLink
            key={href}
            href={href}
            label={label}
            icon={icon}
            isActive={pathname === href || pathname.startsWith(href + '/')}
          />
        ))}
      </div>
    </aside>
  )
}
