import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Sidebar } from '@/components/layouts/Sidebar'

const adminNav = [
  { label: 'Dashboard', href: '/admin', icon: '◈' },
  { label: 'Celebrantes', href: '/admin/celebrantes', icon: '◎' },
  { label: 'Planos', href: '/admin/planos', icon: '◇' },
  { label: 'Assinaturas', href: '/admin/assinaturas', icon: '◆' },
]

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, full_name')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') redirect('/painel')

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--cream)' }}>
      <Sidebar items={adminNav} userName={profile.full_name} userRole="admin" />
      <main className="flex-1 ml-64 p-8">
        {children}
      </main>
    </div>
  )
}
