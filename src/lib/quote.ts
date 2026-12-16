export type Quote = {
  services: string[]
  who?: string
  cnpj?: string
  size?: string
  city?: string
  when?: string
  floor?: string
  ref?: string
}

const list = new Intl.ListFormat('pt-BR', { type: 'conjunction' })

// Monta o texto que vai pré-preenchido no WhatsApp. Só entram as linhas que a pessoa escolheu.
// O Ref vai por último: é a chave que liga a mensagem à linha da planilha de leads.
export function buildMessage({ services, who, cnpj, size, city, when, floor, ref }: Quote) {
  const what = services.length ? list.format(services) : 'terraplenagem'
  return [
    `Olá! Quero um orçamento de ${what}.`,
    who && `Você é: ${who}`,
    cnpj && `CNPJ: ${cnpj}`,
    size && `Área: ${size}`,
    floor && `Valor: ${floor}`,
    city && `Cidade: ${city}`,
    when && `Prazo: ${when}`,
    ref && `Ref: ${ref}`,
  ]
    .filter(Boolean)
    .join('\n')
}

// Confere os 2 dígitos verificadores: barra número inventado, não prova que a empresa está ativa.
// Aceita o formato com letras que a Receita passou a emitir em 2026 (valor = código do caractere - 48).
export function validCnpj(raw: string) {
  const c = raw.toUpperCase().replace(/[.\-/\s]/g, '')
  if (!/^[0-9A-Z]{12}\d{2}$/.test(c) || /^(.)\1+$/.test(c)) return false
  const digit = (base: string) => {
    let sum = 0
    // pesos 2 a 9 da direita para a esquerda, repetindo
    for (let i = 0; i < base.length; i++) sum += (base.charCodeAt(base.length - 1 - i) - 48) * ((i % 8) + 2)
    return sum % 11 < 2 ? 0 : 11 - (sum % 11)
  }
  const d1 = digit(c.slice(0, 12))
  return c.slice(12) === `${d1}${digit(c.slice(0, 12) + d1)}`
}

// Porteiro da folha: só em 'ok' o botão do WhatsApp existe.
// `strict` é a /obras: só empresa com CNPJ válido, recusa a menor faixa e, para quem não sabe a área,
// pede a confirmação do piso em R$. A área é autodeclarada; o CNPJ é o único dado que dá para conferir.
export type Gate = 'falta' | 'pessoa' | 'pequena' | 'confirmar' | 'ok'

export function leadGate(a: {
  who?: string
  size?: string
  cnpj?: string
  person: string
  small: string
  unknown: string
  floorOk: boolean
  strict: boolean
}): Gate {
  if (a.strict && a.who === a.person) return 'pessoa'
  if (a.strict && a.size === a.small) return 'pequena'
  if (!a.who || !a.size || (a.strict && !validCnpj(a.cnpj ?? ''))) return 'falta'
  if (a.strict && a.size === a.unknown && !a.floorOk) return 'confirmar'
  return 'ok'
}

// Sem 0/O/1/I/L: o código é ditado e lido no WhatsApp. 31^4 ≈ 920 mil combinações.
const REF_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'

export function makeRef(random = Math.random) {
  let ref = ''
  for (let i = 0; i < 4; i++) ref += REF_ALPHABET[Math.floor(random() * REF_ALPHABET.length)]
  return ref
}

// Proxy de valor do lead para OBSERVAÇÃO. Tipo e faixa são autodeclarados, então não servem de alvo
// de lance. `who` = peso do tipo (whos em site.ts), `size` = ajuste da faixa (sizes em site.ts).
// Tipo em branco vale 2: fica entre pessoa física (1) e empresa (8).
export function leadValue({ who, size }: { who?: number; size?: number }) {
  return (who ?? 2) + (size ?? 0)
}
