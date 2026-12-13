'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { getStatusLabel, getStatusColor } from '@/lib/utils'

interface Analise {
  id: string
  status: string
  nome_dna: string | null
  frase_essencial: string | null
  traco1_misterio: string | null
  traco2_revelacao: string | null
  traco3_reconhecimento: string | null
  traco4_fio_de_ouro: string | null
  traco5_veredito: string | null
  palavra_reconhecimento: string | null
  nome_fio_de_ouro: string | null
  arquetipo_predominante: string | null
  arquetipo_complementar: string | null
  arquetipo_de_uniao: string | null
  celebrant_notes: string | null
}

interface AnaliseEditorProps {
  coupleId: string
  partner1: string
  partner2: string
  accessToken: string
  analise: Analise | null
  jornadaDate: string
}

const TRACOS_META = [
  { key: 'traco1_misterio', numero: 'I', nome: 'O Mistério', oraculo: 'Aquilo que ainda não compreendemos' },
  { key: 'traco2_revelacao', numero: 'II', nome: 'A Revelação', oraculo: 'Aquilo que começa a ganhar significado' },
  { key: 'traco3_reconhecimento', numero: 'III', nome: 'O Reconhecimento', oraculo: 'Aquilo que passamos a enxergar' },
  { key: 'traco4_fio_de_ouro', numero: 'IV', nome: 'O Fio de Ouro', oraculo: 'A verdade silenciosa que atravessou todos os capítulos' },
  { key: 'traco5_veredito', numero: 'V', nome: 'O Veredito', oraculo: 'Aquilo que a história veio dizer' },
]

export function AnaliseEditor({
  coupleId,
  partner1,
  partner2,
  accessToken,
  analise: initialAnalise,
  jornadaDate,
}: AnaliseEditorProps) {
  const router = useRouter()
  const [analise, setAnalise] = useState<Analise | null>(initialAnalise)
  const [generating, setGenerating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [usedFallback, setUsedFallback] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  function update(field: string, value: string) {
    setAnalise(prev => prev ? { ...prev, [field]: value } : null)
    setSaved(false)
  }

  async function handleGenerate() {
    setGenerating(true)
    setError('')
    setUsedFallback(false)

    try {
      const res = await fetch(`/api/analise/${coupleId}`, { method: 'POST' })
      const data = await res.json()

      if (!res.ok) throw new Error(data.error ?? 'Erro ao gerar análise.')

      setUsedFallback(data.usedFallback)
      router.refresh()
    } catch (e: any) {
      setError(e.message)
    } finally {
      setGenerating(false)
    }
  }

  async function handleSave() {
    if (!analise) return
    setSaving(true)
    setError('')

    try {
      const res = await fetch(`/api/analise/${coupleId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(analise),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Erro ao salvar.')
      }
      setSaved(true)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleApprove() {
    if (!analise) return
    setSaving(true)
    setError('')

    try {
      const res = await fetch(`/api/analise/${coupleId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...analise, status: 'aprovado' }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Erro ao aprovar.')
      }
      setAnalise(a => a ? { ...a, status: 'aprovado' } : null)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  async function handlePublish() {
    if (!analise) return
    setPublishing(true)
    setError('')

    try {
      const res = await fetch(`/api/analise/${coupleId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'publicado' }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Erro ao publicar.')
      }
      setAnalise(a => a ? { ...a, status: 'publicado' } : null)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setPublishing(false)
    }
  }

  const inputStyle = {
    background: 'var(--cream)',
    border: '1px solid var(--border)',
    color: 'var(--foreground)',
    fontFamily: 'var(--font-sans)',
  }

  // ── Estado: sem análise gerada ──
  if (!analise) {
    return (
      <div
        className="rounded-2xl p-10 text-center"
        style={{ background: '#fff', border: '1px solid var(--border)' }}
      >
        <span className="text-5xl" style={{ color: 'var(--gold)' }}>✦</span>
        <h2 className="mt-5 text-2xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>
          Jornada respondida.
        </h2>
        <p className="mt-3 text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
          A jornada de <strong>{partner1} & {partner2}</strong> foi concluída em{' '}
          {new Date(jornadaDate).toLocaleDateString('pt-BR')}.
          <br />
          Clique abaixo para gerar a análise DNA do Amor.
        </p>

        {error && (
          <p className="mt-4 text-sm text-red-600" style={{ fontFamily: 'var(--font-sans)' }}>{error}</p>
        )}

        <button
          onClick={handleGenerate}
          disabled={generating}
          className="mt-6 px-8 py-3.5 rounded-xl text-sm font-medium disabled:opacity-60"
          style={{ background: 'var(--gold)', color: '#fff', fontFamily: 'var(--font-sans)' }}
        >
          {generating ? '✦ Analisando a história...' : '✦ Gerar Análise DNA'}
        </button>

        {generating && (
          <p className="mt-3 text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            A IA está processando as 8 camadas metodológicas. Pode levar 20–40 segundos.
          </p>
        )}
      </div>
    )
  }

  // ── Estado: análise existente ──
  return (
    <div>
      {/* Barra de status e ações */}
      <div
        className="rounded-2xl p-5 mb-6 flex items-center justify-between gap-4 flex-wrap"
        style={{ background: '#fff', border: '1px solid var(--border)' }}
      >
        <div className="flex items-center gap-3">
          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(analise.status)}`} style={{ fontFamily: 'var(--font-sans)' }}>
            {getStatusLabel(analise.status)}
          </span>
          {usedFallback && (
            <span className="text-xs px-2.5 py-1 rounded-full bg-yellow-50 text-yellow-700" style={{ fontFamily: 'var(--font-sans)' }}>
              Gerado por template (configure GROQ_API_KEY para IA)
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {analise.status === 'publicado' ? (
            <div className="flex items-center gap-3">
              <span className="text-xs" style={{ color: '#16a34a', fontFamily: 'var(--font-sans)' }}>
                ✓ Publicado para os noivos
              </span>
              <a
                href={`/jornada/${accessToken}/resultado`}
                target="_blank"
                className="px-4 py-2 rounded-xl text-xs"
                style={{ border: '1px solid var(--gold)', color: 'var(--gold)', fontFamily: 'var(--font-sans)' }}
              >
                Ver resultado →
              </a>
            </div>
          ) : (
            <>
              <button
                onClick={handleGenerate}
                disabled={generating}
                className="px-4 py-2 rounded-xl text-xs disabled:opacity-60"
                style={{ border: '1px solid var(--border)', color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}
              >
                {generating ? 'Regenerando...' : '↺ Regenerar'}
              </button>

              <button
                onClick={handleSave}
                disabled={saving || saved}
                className="px-4 py-2 rounded-xl text-xs disabled:opacity-60"
                style={{ border: '1px solid var(--gold)', color: 'var(--gold)', fontFamily: 'var(--font-sans)' }}
              >
                {saving ? 'Salvando...' : saved ? '✓ Salvo' : 'Salvar edições'}
              </button>

              {analise.status === 'rascunho' && (
                <button
                  onClick={handleApprove}
                  disabled={saving}
                  className="px-4 py-2 rounded-xl text-xs font-medium disabled:opacity-60"
                  style={{ background: '#3B82F6', color: '#fff', fontFamily: 'var(--font-sans)' }}
                >
                  Aprovar análise
                </button>
              )}

              {analise.status === 'aprovado' && (
                <button
                  onClick={handlePublish}
                  disabled={publishing}
                  className="px-5 py-2 rounded-xl text-xs font-medium disabled:opacity-60"
                  style={{ background: 'var(--gold)', color: '#fff', fontFamily: 'var(--font-sans)' }}
                >
                  {publishing ? 'Publicando...' : '✦ Publicar para os noivos'}
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {error && (
        <p className="mb-4 text-sm text-red-600" style={{ fontFamily: 'var(--font-sans)' }}>{error}</p>
      )}

      {/* Dados essenciais */}
      <div className="rounded-2xl p-6 mb-6" style={{ background: '#fff', border: '1px solid var(--border)' }}>
        <h2 className="text-lg font-light mb-5" style={{ fontFamily: 'var(--font-serif)' }}>Identidade do DNA</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-xs mb-1.5" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
              Nome do DNA
            </label>
            <input
              type="text"
              value={analise.nome_dna ?? ''}
              onChange={e => update('nome_dna', e.target.value)}
              className="w-full px-4 py-3 rounded-xl text-sm outline-none"
              style={inputStyle}
            />
          </div>

          <div>
            <label className="block text-xs mb-1.5" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
              Frase Essencial
            </label>
            <input
              type="text"
              value={analise.frase_essencial ?? ''}
              onChange={e => update('frase_essencial', e.target.value)}
              className="w-full px-4 py-3 rounded-xl text-sm outline-none"
              style={inputStyle}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            {[
              { key: 'palavra_reconhecimento', label: 'Palavra do Reconhecimento' },
              { key: 'nome_fio_de_ouro', label: 'Nome do Fio de Ouro' },
            ].map(f => (
              <div key={f.key} className="col-span-1">
                <label className="block text-xs mb-1.5" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
                  {f.label}
                </label>
                <input
                  type="text"
                  value={(analise as any)[f.key] ?? ''}
                  onChange={e => update(f.key, e.target.value)}
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                  style={inputStyle}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Arquétipos */}
      <div className="rounded-2xl p-6 mb-6" style={{ background: '#fff', border: '1px solid var(--border)' }}>
        <h2 className="text-lg font-light mb-5" style={{ fontFamily: 'var(--font-serif)' }}>Geometria Arquetípica</h2>
        <div className="grid grid-cols-3 gap-4">
          {[
            { key: 'arquetipo_predominante', label: 'Predominante' },
            { key: 'arquetipo_complementar', label: 'Complementar' },
            { key: 'arquetipo_de_uniao', label: 'De União (Nome do Amor)' },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-xs mb-1.5" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
                {f.label}
              </label>
              <input
                type="text"
                value={(analise as any)[f.key] ?? ''}
                onChange={e => update(f.key, e.target.value)}
                className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                style={inputStyle}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Os 5 Traços */}
      {TRACOS_META.map(traco => (
        <div
          key={traco.key}
          className="rounded-2xl p-6 mb-6"
          style={{ background: '#fff', border: '1px solid var(--border)' }}
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs tracking-widest uppercase mb-1" style={{ color: 'var(--gold)', fontFamily: 'var(--font-sans)' }}>
                Traço {traco.numero}
              </p>
              <h3 className="text-xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>
                {traco.nome}
              </h3>
              <p className="text-xs mt-1 italic" style={{ color: 'var(--muted)', fontFamily: 'var(--font-serif)' }}>
                "{traco.oraculo}"
              </p>
            </div>
          </div>
          <textarea
            value={(analise as any)[traco.key] ?? ''}
            onChange={e => update(traco.key, e.target.value)}
            rows={traco.key === 'traco5_veredito' ? 4 : 10}
            className="w-full px-5 py-4 rounded-xl text-sm leading-relaxed resize-y outline-none"
            style={inputStyle}
            placeholder={`Escreva o ${traco.nome} aqui...`}
          />
        </div>
      ))}

      {/* Notas internas */}
      <div className="rounded-2xl p-6 mb-6" style={{ background: '#fff', border: '1px solid var(--border)' }}>
        <h2 className="text-lg font-light mb-4" style={{ fontFamily: 'var(--font-serif)' }}>
          Notas do Celebrante
          <span className="ml-2 text-xs font-normal" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            (uso interno, não aparece para os noivos)
          </span>
        </h2>
        <textarea
          value={analise.celebrant_notes ?? ''}
          onChange={e => update('celebrant_notes', e.target.value)}
          rows={3}
          className="w-full px-5 py-4 rounded-xl text-sm leading-relaxed resize-none outline-none"
          style={inputStyle}
          placeholder="Observações, contexto adicional, pontos de atenção..."
        />
      </div>

      {/* Botão de salvar no rodapé */}
      {analise.status !== 'publicado' && (
        <div className="flex gap-3 pb-8">
          <button
            onClick={handleSave}
            disabled={saving || saved}
            className="px-8 py-3.5 rounded-xl text-sm font-medium disabled:opacity-60"
            style={{ background: 'var(--gold)', color: '#fff', fontFamily: 'var(--font-sans)' }}
          >
            {saving ? 'Salvando...' : saved ? '✓ Alterações salvas' : 'Salvar alterações'}
          </button>

          {analise.status === 'rascunho' && (
            <button
              onClick={handleApprove}
              disabled={saving}
              className="px-8 py-3.5 rounded-xl text-sm font-medium disabled:opacity-60"
              style={{ background: '#3B82F6', color: '#fff', fontFamily: 'var(--font-sans)' }}
            >
              Aprovar análise
            </button>
          )}

          {analise.status === 'aprovado' && (
            <button
              onClick={handlePublish}
              disabled={publishing}
              className="px-8 py-3.5 rounded-xl text-sm font-medium disabled:opacity-60"
              style={{ background: '#16a34a', color: '#fff', fontFamily: 'var(--font-sans)' }}
            >
              {publishing ? 'Publicando...' : '✦ Publicar para os noivos'}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
