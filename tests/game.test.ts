import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { deal, deck, jutsus, outcome, score, transition } from '../src/game.ts'

test('26 ninjas únicos com valores numéricos de 1 a 10', () => {
  assert.equal(new Set(deck.map(c => c.name)).size, 26)
  assert.equal(new Set(deck.map(c => c.id)).size, deck.length)
  for (const card of deck) {
    assert.ok(existsSync(`public/art/${card.id}.webp`), card.name)
    for (const key of jutsus) {
      assert.ok(Number.isInteger(card[key]) && card[key] > 0 && card[key] <= 10)
    }
  }
})

test('10 vence 9, e empates pontuam para os dois lados', () => {
  const round = { player: deck[1], rival: deck[0], jutsu: 'ninjutsu' as const }
  assert.equal(outcome(score([round])), 'win')
  assert.equal(outcome(score([{...round, jutsu: 'taijutsu'}])), 'loss')
  const tie = score([{ ...round, rival: deck[2] }])
  assert.deepEqual(tie, { player: 1, rival: 1 })
  assert.equal(outcome(tie), 'draw')
})

test('partida completa sem repetições, jogadas indevidas ou pontuação dupla', () => {
  let match = deal(() => 0)
  assert.equal(new Set([...match.hand, ...match.opponents]).size, 6)
  for (const [index, jutsu] of jutsus.entries()) {
    assert.equal(match.phase, 'choose')
    assert.equal(transition(match, { type: 'play', jutsu }), match)
    assert.equal(transition(match, { type: 'select', id: 99 }), match)
    const id = match.hand[0].id
    match = transition(match, { type: 'select', id })
    assert.equal(transition(match, { type: 'select', id }).selected, null)
    match = transition(match, { type: 'play', jutsu })
    assert.equal(match.history.length, index + 1)
    assert.equal(match.phase, 'reveal')
    assert.equal(transition(match, { type: 'play', jutsu }), match)
    assert.equal(transition(match, { type: 'next' }), match)
    match = transition(match, { type: 'reveal' })
    assert.equal(match.phase, 'result')
    match = transition(match, { type: 'next' })
    assert.equal(transition(match, { type: 'select', id }), match)
  }
  assert.equal(match.phase, 'end')
  assert.equal(match.hand.length, 0)
  const fresh = transition(match, { type: 'restart', match: deal() })
  assert.equal(fresh.history.length, 0)
  assert.equal(fresh.hand.length, 3)
})
