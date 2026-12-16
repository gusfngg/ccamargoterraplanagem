import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildMessage, leadGate, leadValue, makeRef, validCnpj } from './quote.ts'
import { AREA_MINIMA, sizes, whos } from './site.ts'

test('sem escolhas vira pedido genérico', () => {
  assert.equal(buildMessage({ services: [] }), 'Olá! Quero um orçamento de terraplenagem.')
})

test('junta serviços em português e só inclui linhas preenchidas', () => {
  assert.equal(
    buildMessage({
      services: ['limpeza de terreno', 'nivelamento', 'escavação'],
      size: 'até 300 m²',
      city: 'Votorantim',
    }),
    'Olá! Quero um orçamento de limpeza de terreno, nivelamento e escavação.\nÁrea: até 300 m²\nCidade: Votorantim',
  )
})

test('mensagem completa traz "Você é" depois do pedido e o Ref na última linha', () => {
  assert.equal(
    buildMessage({
      services: ['escavação'],
      who: 'construtora',
      size: 'de 5.000 a 20.000 m²',
      city: 'Sorocaba',
      when: 'o quanto antes',
      ref: 'K7QM',
    }),
    'Olá! Quero um orçamento de escavação.\nVocê é: construtora\nÁrea: de 5.000 a 20.000 m²\nCidade: Sorocaba\nPrazo: o quanto antes\nRef: K7QM',
  )
})

test('Ref sozinho continua sendo a última linha', () => {
  assert.equal(buildMessage({ services: [], ref: 'AB23' }), 'Olá! Quero um orçamento de terraplenagem.\nRef: AB23')
})

test('makeRef: 4 caracteres, sem ambíguos (0 O 1 I L)', () => {
  for (let i = 0; i < 500; i++) assert.match(makeRef(), /^[2-9A-HJKMNP-Z]{4}$/)
})

test('makeRef: cobre o alfabeto inteiro (31 símbolos) nas pontas', () => {
  assert.equal(makeRef(() => 0), '2222')
  assert.equal(makeRef(() => 0.999999), 'ZZZZ')
})

test('leadValue: tipo vazio vale 2, faixa só soma um ajuste', () => {
  assert.equal(leadValue({}), 2)
  assert.equal(leadValue({ who: 1 }), 1)
  assert.equal(leadValue({ who: 10, size: 2 }), 12)
  assert.equal(leadValue({ size: 3 }), 5)
})

test('contrato com a /obras: ids dos tipos de cliente e pesos em ordem de valor', () => {
  assert.deepEqual(
    whos.map((w) => w.id),
    ['pf', 'construtora', 'loteadora', 'empresa'],
  )
  const weight = Object.fromEntries(whos.map((w) => [w.id, w.weight]))
  assert.ok(weight.pf >= 1 && weight.pf < weight.empresa && weight.empresa < weight.construtora)
  assert.equal(weight.construtora, weight.loteadora)
})

test('faixas: ajuste cresce com o tamanho e "Não sei" não ganha bônus', () => {
  const bonus = sizes.map(([, , b]) => b)
  assert.ok(bonus[0] < bonus[1] && bonus[1] < bonus[2] && bonus[2] < bonus[3])
  assert.equal(bonus[4], 0)
})

test('leadGate: /obras recusa a menor área e exige o piso de quem não sabe a área', () => {
  const base = { who: 'construtora', cnpj: '11.222.333/0001-81', person: 'pessoa física', small: 'até 1.000 m²', unknown: 'tamanho a confirmar', floorOk: false }
  const g = (size: string, extra = {}) => leadGate({ ...base, size, strict: true, ...extra })
  assert.equal(g('até 1.000 m²'), 'pequena')
  assert.equal(g('até 1.000 m²', { floorOk: true }), 'pequena')
  assert.equal(g('de 1.000 a 5.000 m²'), 'ok')
  assert.equal(g('tamanho a confirmar'), 'confirmar')
  assert.equal(g('tamanho a confirmar', { floorOk: true }), 'ok')
  assert.equal(g(''), 'falta')
  assert.equal(g('de 1.000 a 5.000 m²', { who: '' }), 'falta')
  assert.equal(g('mais de 20.000 m²', { who: 'pessoa física' }), 'pessoa')
  assert.equal(g('mais de 20.000 m²', { cnpj: '' }), 'falta')
  assert.equal(g('mais de 20.000 m²', { cnpj: '11.222.333/0001-82' }), 'falta')
  // home: área é obrigatória, mas ninguém é recusado
  assert.equal(g('até 1.000 m²', { strict: false, who: 'pessoa física', cnpj: '' }), 'ok')
  assert.equal(g('até 1.000 m²', { strict: false }), 'ok')
})

test('a faixa recusada é a que termina na área mínima anunciada', () => {
  assert.equal(sizes[0][1], `até ${AREA_MINIMA}`)
})

test('validCnpj confere os dígitos, com ou sem pontuação e no formato com letras', () => {
  for (const ok of ['11.222.333/0001-81', '11222333000181', '12.ABC.345/01DE-35', '12abc34501de35']) assert.ok(validCnpj(ok), ok)
  for (const no of ['', '11.222.333/0001-82', '00000000000000', '123', '12.ABC.345/01DE-36']) assert.ok(!validCnpj(no), no)
})
