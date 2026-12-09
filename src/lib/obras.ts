import type { StaticImageData } from 'next/image'
import bild from '@/assets/clientes/bild.svg'
import hoss from '@/assets/clientes/hoss.png'
import julioKalil from '@/assets/clientes/julio-kalil.png'
import nal from '@/assets/clientes/nal.png'
import planeta from '@/assets/clientes/planeta.svg'
import steelcorp from '@/assets/clientes/steelcorp.png'
import toyota from '@/assets/clientes/toyota.svg'

// Dados da /obras que só o cliente sabe. Vazio = a seção correspondente não aparece.
// NUNCA preencher com estimativa: só número, documento e obra que existem de verdade.

// Máquinas próprias, ex.: { maquina: 'Escavadeira hidráulica', qtd: 2 }.
export const FROTA: { maquina: string; qtd: number }[] = []

// Uma frase sobre a maior obra feita, ex.: 'Corte e aterro de X m³ para galpão em Sorocaba'.
export const MAIOR_OBRA: string | null = null

// Documentos que a empresa já tem para cadastro de fornecedor, ex.: 'CNPJ ativo', 'ART', 'Seguro de máquinas'.
export const DOCUMENTOS: string[] = []

// Empresas em cujas obras a CCamargo já trabalhou (lista do Ivan, 2026-12-09). Só EMPRESA:
// nome de pessoa em propaganda exige autorização (Código Civil, art. 18).
// Logos na cor oficial, baixados em 2026-12-09 do site de cada empresa (src/assets/clientes). Exceções:
// Toyota vem do Wikimedia Commons (o site dela só serve o logo em preto e em branco); Hoss é o logo do
// cabeçalho do site com o selo de 50 anos recortado; NAL é o da matriz (North American Lighting, grupo
// Koito), porque não achei marca própria da NAL do Brasil.
// `fato` fala só do TAMANHO da empresa, nunca de uma obra específica: embaixo de "Já trabalhamos em
// obras de", citar um prédio ou fábrica soaria como "fomos nós que fizemos".
// `branco`: o site da empresa só tem o logo em branco (fundo escuro), que some no fundo claro da página.
// A página pinta esse de preto. Sai quando o Ivan mandar o arquivo colorido.
export type Cliente = { nome: string; logo: StaticImageData; fato?: string; branco?: boolean }

// DESTAQUE fica parado e grande na /obras; CLIENTES roda na faixa embaixo.
export const CLIENTES_DESTAQUE: Cliente[] = [
  // Líder mundial em vendas pelo 6º ano seguido em 2025 (11,3 milhões de veículos), segundo a imprensa.
  { nome: 'Toyota', logo: toyota, fato: 'Maior montadora do mundo em vendas.' },
  // bild.com.br, lido em 2026-12-09: "+19 anos de história, +15 mil unidades lançadas".
  { nome: 'Bild', logo: bild, fato: 'Mais de 15 mil unidades lançadas em 19 anos.' },
  // construtoraplaneta.com.br/sobre, lido em 2026-12-09: 70 empreendimentos, + de 842 mil m² (1998 a 2026).
  { nome: 'Planeta', logo: planeta, fato: '70 empreendimentos e mais de 842 mil m² construídos.' },
]
export const CLIENTES: Cliente[] = [
  { nome: 'Construtora Hoss', logo: hoss },
  { nome: 'SteelCorp', logo: steelcorp },
  { nome: 'NAL do Brasil', logo: nal },
  { nome: 'Julio & Kalil', logo: julioKalil, branco: true },
]

// Caminho do kit de apresentação em PDF (arquivo em /public), ex.: '/kit-ccamargo.pdf'.
export const KIT_PDF: string | null = null
