'use client'

import { useState } from 'react'

export function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    await navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      onClick={copy}
      className="px-4 py-3 rounded-xl text-sm whitespace-nowrap transition-all"
      style={{
        background: copied ? '#22c55e' : 'var(--gold)',
        color: '#fff',
        fontFamily: 'var(--font-sans)',
      }}
    >
      {copied ? '✓ Copiado!' : 'Copiar link'}
    </button>
  )
}
