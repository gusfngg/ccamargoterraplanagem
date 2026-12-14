'use client'

import { useEffect } from 'react'
import { captureClickIds } from '@/lib/attribution'
import { ADS_PHONE, GA4 } from '@/lib/site'

// Fica no layout porque o gclid chega em qualquer página (a /obras, por exemplo), não só na home.
// Também mede o funil antes do lead: abrir a folha de orçamento e clicar no telefone.
export function ClickIds() {
  useEffect(() => {
    captureClickIds()
    // Um ouvinte no documento cobre todos os botões, inclusive os que ainda vão ser criados.
    function onClick(e: MouseEvent) {
      const el = (e.target as Element).closest('a[href^="tel:"], [data-quote]')
      if (!el) return
      // Telefone: o GTM já manda `contato_telefone` ao Analytics; aqui só falta a conversão na conta de anúncios.
      if (el.matches('a[href^="tel:"]')) window.gtag?.('event', 'conversion', { send_to: ADS_PHONE })
      else window.gtag?.('event', 'abrir_orcamento', { send_to: GA4 })
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])
  return null
}
