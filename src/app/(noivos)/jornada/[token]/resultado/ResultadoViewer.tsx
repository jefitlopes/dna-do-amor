'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Link from 'next/link'
import type { Slide } from '@/lib/slides'

interface ResultadoViewerProps {
  slides: Slide[]
  partner1: string
  partner2: string
  token: string
  coupleId: string
}

// ─── Cores por Traço ──────────────────────────────────────────────────────────
const TRACO_ACCENT: Record<number, string> = {
  1: '#8B7355',
  2: '#6B8B6B',
  3: '#7B6B8B',
  4: '#8B6B6B',
  5: '#C9A84C',
}

// ─── Renderização de cada tipo de slide ──────────────────────────────────────

function SlideContent({ slide }: { slide: Slide }) {
  const accent = slide.traco ? TRACO_ACCENT[slide.traco] : 'var(--gold)'

  switch (slide.tipo) {

    // ── Capa ──────────────────────────────────────────────
    case 'capa':
      return (
        <div className="flex flex-col items-center justify-center h-full px-8 text-center">
          <span className="text-3xl mb-8" style={{ color: 'var(--gold)' }}>✦</span>
          <p className="text-xs tracking-widest uppercase mb-6"
            style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            DNA do Amor
          </p>
          <h1 className="text-4xl sm:text-5xl font-light leading-tight mb-6"
            style={{ fontFamily: 'var(--font-serif)' }}>
            {slide.nomesCasal}
          </h1>
          <div className="w-10 mb-6" style={{ height: '1px', background: 'var(--gold-light)' }} />
          <p className="text-xl font-light italic leading-relaxed"
            style={{ fontFamily: 'var(--font-serif)', color: 'var(--gold)' }}>
            {slide.nomeDna}
          </p>
          {slide.fraseEssencial && (
            <p className="mt-4 text-sm leading-relaxed max-w-xs"
              style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
              {slide.fraseEssencial}
            </p>
          )}
          <p className="mt-10 text-xs animate-bounce"
            style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            deslize para começar →
          </p>
        </div>
      )

    // ── Cabeçalho de Traço ────────────────────────────────
    case 'traco_header':
      return (
        <div className="flex flex-col items-center justify-center h-full px-8 text-center">
          <div className="mb-6 w-12 h-px" style={{ background: accent }} />
          <p className="text-xs tracking-widest uppercase mb-3"
            style={{ color: accent, fontFamily: 'var(--font-sans)' }}>
            {slide.tracoNumero}
          </p>
          <h2 className="text-4xl sm:text-5xl font-light mb-6"
            style={{ fontFamily: 'var(--font-serif)' }}>
            {slide.tracoNome}
          </h2>
          <p className="text-base italic leading-relaxed max-w-xs"
            style={{ fontFamily: 'var(--font-serif)', color: 'var(--muted)' }}>
            "{slide.oraculo}"
          </p>
          <div className="mt-8 w-12 h-px" style={{ background: accent }} />
        </div>
      )

    // ── Narrativa ─────────────────────────────────────────
    case 'narrativa':
      return (
        <div className="flex flex-col justify-center h-full px-8 py-16">
          <div className="max-w-lg mx-auto w-full space-y-6">
            {slide.paragrafos?.map((p, i) => (
              <p key={i}
                className="text-base sm:text-lg font-light leading-relaxed"
                style={{ fontFamily: 'var(--font-serif)', color: 'var(--foreground)' }}>
                {p}
              </p>
            ))}
          </div>
        </div>
      )

    // ── Revelação — Palavra do Reconhecimento ─────────────
    case 'revelacao_palavra':
      return (
        <div className="flex flex-col items-center justify-center h-full px-8 text-center">
          <p className="text-sm mb-8 leading-relaxed max-w-xs"
            style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            {slide.titulo}
          </p>
          <div className="relative">
            <div className="absolute -inset-6 rounded-3xl opacity-10"
              style={{ background: TRACO_ACCENT[3] }} />
            <p className="relative text-5xl sm:text-6xl font-light"
              style={{ fontFamily: 'var(--font-serif)', color: TRACO_ACCENT[3] }}>
              {slide.destaque}
            </p>
          </div>
          <p className="mt-8 text-sm italic"
            style={{ fontFamily: 'var(--font-serif)', color: 'var(--muted)' }}>
            {slide.contexto}
          </p>
        </div>
      )

    // ── Revelação — Fio de Ouro ───────────────────────────
    case 'revelacao_fio':
      return (
        <div className="flex flex-col items-center justify-center h-full px-8 text-center">
          <p className="text-xs tracking-widest uppercase mb-6"
            style={{ color: TRACO_ACCENT[4], fontFamily: 'var(--font-sans)' }}>
            {slide.titulo}
          </p>
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mb-6"
            style={{ border: `2px solid ${TRACO_ACCENT[4]}` }}>
            <span style={{ color: TRACO_ACCENT[4] }}>✦</span>
          </div>
          <p className="text-4xl sm:text-5xl font-light mb-6"
            style={{ fontFamily: 'var(--font-serif)', color: TRACO_ACCENT[4] }}>
            {slide.destaque}
          </p>
          <p className="text-sm italic max-w-xs leading-relaxed"
            style={{ fontFamily: 'var(--font-serif)', color: 'var(--muted)' }}>
            {slide.contexto}
          </p>
        </div>
      )

    // ── Arquétipos ────────────────────────────────────────
    case 'arquetipos':
      return (
        <div className="flex flex-col items-center justify-center h-full px-8 text-center">
          <p className="text-xs tracking-widest uppercase mb-8"
            style={{ color: 'var(--gold)', fontFamily: 'var(--font-sans)' }}>
            A Geometria do Amor de Vocês
          </p>
          <div className="w-full max-w-sm space-y-4">
            {[
              { label: 'Força Motriz', valor: slide.predominante, desc: 'O tom principal da relação' },
              { label: 'Ponto de Equilíbrio', valor: slide.complementar, desc: 'O que traz equilíbrio' },
            ].map(item => (
              <div key={item.label}
                className="p-4 rounded-2xl text-left"
                style={{ background: '#fff', border: '1px solid var(--border)' }}>
                <p className="text-xs mb-1" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
                  {item.label}
                </p>
                <p className="text-lg font-light" style={{ fontFamily: 'var(--font-serif)' }}>
                  {item.valor}
                </p>
              </div>
            ))}
            <div
              className="p-4 rounded-2xl text-left"
              style={{ background: 'var(--gold)', border: '1px solid var(--gold)' }}>
              <p className="text-xs mb-1" style={{ color: 'rgba(255,255,255,0.7)', fontFamily: 'var(--font-sans)' }}>
                Alquimia Final — O Nome do Amor de Vocês
              </p>
              <p className="text-lg font-light text-white" style={{ fontFamily: 'var(--font-serif)' }}>
                {slide.uniao}
              </p>
            </div>
          </div>
        </div>
      )

    // ── DNA Revelado ──────────────────────────────────────
    case 'dna_revelado':
      return (
        <div className="flex flex-col items-center justify-center h-full px-8 text-center">
          <p className="text-xs tracking-widest uppercase mb-6"
            style={{ color: 'var(--gold)', fontFamily: 'var(--font-sans)' }}>
            O DNA do Amor de Vocês
          </p>
          <span className="text-5xl mb-6" style={{ color: 'var(--gold)' }}>✦</span>
          <h2 className="text-3xl sm:text-4xl font-light leading-tight mb-4"
            style={{ fontFamily: 'var(--font-serif)', color: 'var(--gold)' }}>
            {slide.nomeDna}
          </h2>
          <div className="w-10 mb-6" style={{ height: '1px', background: 'var(--gold-light)' }} />
          <p className="text-base italic leading-relaxed max-w-sm"
            style={{ fontFamily: 'var(--font-serif)', color: 'var(--muted)' }}>
            {slide.fraseEssencial}
          </p>
          <p className="mt-8 text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            {slide.nomesCasal}
          </p>
        </div>
      )

    // ── Encerramento ──────────────────────────────────────
    case 'encerramento':
      return (
        <div className="flex flex-col items-center justify-center h-full px-8 text-center">
          <span className="text-4xl mb-8" style={{ color: 'var(--gold)' }}>✦</span>
          <div className="max-w-sm">
            {slide.mensagem?.split('\n\n').map((linha, i) => (
              <p key={i}
                className={`font-light leading-relaxed ${i > 0 ? 'mt-5' : ''}`}
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: i === 0 ? '1.5rem' : '1.1rem',
                  color: i === 0 ? 'var(--foreground)' : 'var(--muted)',
                }}>
                {linha}
              </p>
            ))}
          </div>
          <div className="mt-10 w-10" style={{ height: '1px', background: 'var(--gold-light)' }} />
        </div>
      )

    default:
      return null
  }
}

// ─── Viewer principal ─────────────────────────────────────────────────────────

export function ResultadoViewer({ slides, partner1, partner2, token, coupleId }: ResultadoViewerProps) {
  const [current, setCurrent] = useState(0)
  const [animating, setAnimating] = useState(false)
  const [direction, setDirection] = useState<'next' | 'prev'>('next')
  const touchStart = useRef<number | null>(null)
  const total = slides.length

  const goTo = useCallback((index: number, dir: 'next' | 'prev') => {
    if (animating || index < 0 || index >= total) return
    setDirection(dir)
    setAnimating(true)
    setTimeout(() => {
      setCurrent(index)
      setAnimating(false)
    }, 300)
  }, [animating, total])

  const next = useCallback(() => goTo(current + 1, 'next'), [current, goTo])
  const prev = useCallback(() => goTo(current - 1, 'prev'), [current, goTo])

  // Teclado
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next()
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') prev()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev])

  // Touch/swipe
  function onTouchStart(e: React.TouchEvent) {
    touchStart.current = e.touches[0].clientX
  }
  function onTouchEnd(e: React.TouchEvent) {
    if (touchStart.current === null) return
    const diff = touchStart.current - e.changedTouches[0].clientX
    if (Math.abs(diff) > 50) {
      diff > 0 ? next() : prev()
    }
    touchStart.current = null
  }

  const progresso = ((current + 1) / total) * 100
  const slide = slides[current]
  const isLast = current === total - 1

  return (
    <div
      className="fixed inset-0 flex flex-col"
      style={{ background: 'var(--cream)' }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Barra de progresso */}
      <div className="flex-shrink-0" style={{ background: 'var(--border)', height: '3px' }}>
        <div
          style={{
            width: `${progresso}%`,
            height: '3px',
            background: 'var(--gold)',
            transition: 'width 0.4s ease',
          }}
        />
      </div>

      {/* Contador */}
      <div
        className="flex-shrink-0 flex items-center justify-between px-6 py-3"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div className="flex items-center gap-2">
          <span style={{ color: 'var(--gold)', fontSize: '14px' }}>✦</span>
          <span className="text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            DNA do Amor
          </span>
        </div>
        <span className="text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
          {current + 1} / {total}
        </span>
      </div>

      {/* Slide */}
      <div className="flex-1 overflow-hidden relative">
        <div
          className="absolute inset-0"
          style={{
            opacity: animating ? 0 : 1,
            transform: animating
              ? `translateY(${direction === 'next' ? '12px' : '-12px'})`
              : 'translateY(0)',
            transition: animating ? 'none' : 'opacity 0.35s ease, transform 0.35s ease',
          }}
        >
          <div className="h-full max-w-lg mx-auto">
            <SlideContent slide={slide} />
          </div>
        </div>
      </div>

      {/* Navegação */}
      <div
        className="flex-shrink-0 px-6 py-5 flex items-center justify-between"
        style={{ borderTop: '1px solid var(--border)' }}
      >
        <button
          onClick={prev}
          disabled={current === 0}
          className="px-5 py-2.5 rounded-xl text-sm transition-opacity disabled:opacity-0"
          style={{ border: '1px solid var(--border)', color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}
        >
          ← Voltar
        </button>

        {/* Dots de progresso por Traço */}
        <div className="flex gap-1.5 items-center">
          {[0, 1, 2, 3, 4, 5, 6].map(i => {
            const frac = i / 6
            const active = progresso / 100 >= frac
            return (
              <div
                key={i}
                className="rounded-full transition-all"
                style={{
                  width: active ? '20px' : '6px',
                  height: '6px',
                  background: active ? 'var(--gold)' : 'var(--border)',
                }}
              />
            )
          })}
        </div>

        {isLast ? (
          <Link
            href={`/jornada/${token}/feedback-dna`}
            className="px-5 py-2.5 rounded-xl text-sm font-medium"
            style={{ background: 'var(--gold)', color: '#fff', fontFamily: 'var(--font-sans)' }}
          >
            Concluir ✦
          </Link>
        ) : (
          <button
            onClick={next}
            className="px-5 py-2.5 rounded-xl text-sm font-medium"
            style={{ background: 'var(--gold)', color: '#fff', fontFamily: 'var(--font-sans)' }}
          >
            Avançar →
          </button>
        )}
      </div>
    </div>
  )
}
