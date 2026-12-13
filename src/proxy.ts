import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const { pathname } = request.nextUrl

  // Rotas totalmente públicas — não precisa checar sessão
  const publicRoutes = ['/', '/auth/login', '/auth/registro', '/auth/callback']
  const isPublicRoute =
    publicRoutes.some(r => pathname === r) ||
    pathname.startsWith('/jornada/') ||
    pathname.startsWith('/api/jornada/') ||
    pathname.startsWith('/api/analise/')

  // Para rotas públicas, passa direto sem chamar o Supabase
  if (isPublicRoute) return supabaseResponse

  // Para rotas protegidas, verifica a sessão localmente (sem rede)
  try {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll()
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
            supabaseResponse = NextResponse.next({ request })
            cookiesToSet.forEach(({ name, value, options }) =>
              supabaseResponse.cookies.set(name, value, options)
            )
          },
        },
      }
    )

    // getSession valida o JWT localmente (sem chamada de rede) — adequado para middleware
    const { data: { session } } = await supabase.auth.getSession()
    const user = session?.user ?? null

    // Sem sessão em rota protegida → login
    if (!user) {
      return NextResponse.redirect(new URL('/auth/login', request.url))
    }

    // Com sessão no login/registro → redireciona para o painel correto
    if (pathname === '/auth/login' || pathname === '/auth/registro') {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

      return NextResponse.redirect(
        new URL(profile?.role === 'admin' ? '/admin' : '/painel', request.url)
      )
    }

    // Protege /admin para não-admins
    if (pathname.startsWith('/admin')) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

      if (profile?.role !== 'admin') {
        return NextResponse.redirect(new URL('/painel', request.url))
      }
    }

  } catch (err) {
    console.error('[proxy] erro:', err)
    // Em caso de erro, redireciona para login por segurança
    if (!isPublicRoute) {
      return NextResponse.redirect(new URL('/auth/login', request.url))
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
