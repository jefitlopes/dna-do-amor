'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

interface NavItem {
  label: string
  href: string
  icon: string
}

interface SidebarProps {
  items: NavItem[]
  userName: string
  userRole: string
}

export function Sidebar({ items, userName, userRole }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  return (
    <aside
      className="fixed left-0 top-0 h-full w-64 flex flex-col z-30"
      style={{ background: '#1A1612', borderRight: '1px solid #2A2520' }}
    >
      {/* Logo */}
      <div className="px-6 py-8 border-b" style={{ borderColor: '#2A2520' }}>
        <div className="flex items-center gap-3">
          <span className="text-2xl" style={{ color: 'var(--gold)' }}>✦</span>
          <div>
            <p className="font-light text-lg leading-tight" style={{ color: '#FAF8F3', fontFamily: 'var(--font-serif)' }}>
              DNA do Amor
            </p>
            <p className="text-xs mt-0.5" style={{ color: '#6B6B6B', fontFamily: 'var(--font-sans)' }}>
              {userRole === 'admin' ? 'Administrador' : 'Celebrante'}
            </p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
        {items.map(item => {
          const active = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all',
                active
                  ? 'text-white'
                  : 'hover:bg-white/5'
              )}
              style={{
                background: active ? 'var(--gold)' : 'transparent',
                color: active ? '#fff' : '#A09080',
                fontFamily: 'var(--font-sans)',
              }}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* User + Logout */}
      <div className="px-4 py-5 border-t" style={{ borderColor: '#2A2520' }}>
        <div className="flex items-center gap-3 mb-3">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium"
            style={{ background: 'var(--gold)', color: '#fff', fontFamily: 'var(--font-sans)' }}
          >
            {userName.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm truncate" style={{ color: '#FAF8F3', fontFamily: 'var(--font-sans)' }}>
              {userName}
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full text-left px-3 py-2 rounded-lg text-xs transition-all hover:bg-white/5"
          style={{ color: '#6B6B6B', fontFamily: 'var(--font-sans)' }}
        >
          ↩ Sair
        </button>
      </div>
    </aside>
  )
}
