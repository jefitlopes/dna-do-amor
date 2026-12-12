import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Sidebar } from '@/components/layouts/Sidebar'

const celebranteNav = [
  { label: 'Painel', href: '/painel', icon: '◈' },
  { label: 'Meus Casais', href: '/painel/casais', icon: '♡' },
  { label: 'Novo Casal', href: '/painel/casais/novo', icon: '+' },
  { label: 'Meu Perfil', href: '/painel/perfil', icon: '◎' },
]

export default async function CelebranteLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, full_name')
    .eq('id', user.id)
    .single()

  if (!profile || !['celebrante', 'admin'].includes(profile.role)) {
    redirect('/auth/login')
  }

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--cream)' }}>
      <Sidebar items={celebranteNav} userName={profile.full_name} userRole="celebrante" />
      <main className="flex-1 ml-64 p-8">
        {children}
      </main>
    </div>
  )
}
