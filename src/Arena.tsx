import { useEffect, useLayoutEffect, useReducer, useRef } from 'react'
import { ArrowRight, Check, RotateCcw } from 'lucide-react'
import { Back, Card, Shuriken, SymbolOf } from './Card'
import { Impact } from './Impact'
import { deal, jutsus, outcome, rounds, score, transition, type Match } from './game.ts'
import { play, read, save } from './sound'

const labels = { win: 'Vitória', loss: 'Derrota', draw: 'Empate' }

function Results({ match, restart }: { match: Match, restart: () => void }) {
  const tally = score(match.history)
  const result = outcome(tally)
  return <section className="results">
    <h1 className={result}>{labels[result]}</h1>
    <div className="finalScore">Você <strong>{tally.player} × {tally.rival}</strong> Rival</div>
    {match.history.map(({player, rival, jutsu}, index) =>
      <div className="summary" key={player.id}>
        <span>{player.name}</span>
        <b>{player[jutsu]}</b>
        <small className={jutsu}><SymbolOf kind={jutsu}/>{jutsu}</small>
        <b>{rival[jutsu]}</b>
        <span>{rival.name}</span>
        <span className="sr">Rodada {index + 1}</span>
      </div>
    )}
    <button className="brush primary" onClick={restart}><RotateCcw/>Jogar de novo</button>
    <a className="simple" href="#/" onClick={() => play('back')}>Voltar ao menu</a>
  </section>
}

export function Arena() {
  const [match, dispatch] = useReducer(transition, undefined, () => deal())
  const { phase, selected, history, opponents, hand } = match
  const last = history.at(-1)
  const revealing = phase === 'reveal'
  const tally = score(revealing ? history.slice(0, -1) : history)
  const action = useRef<HTMLButtonElement>(null)
  const recorded = useRef(false)
  const arena = useRef<HTMLElement>(null)
  const origins = useRef<DOMRect[]>([])
  const result = last && phase === 'result' ? outcome(score([last])) : undefined

  function duel() {
    const table = arena.current!
    origins.current = ['.hand [aria-pressed=true] .card', '.opponents .card'].map(
      selector => table.querySelector(selector)!.getBoundingClientRect()
    )
    play(matchMedia('(prefers-reduced-motion: reduce)').matches ? 'place' : 'engage')
    dispatch({ type: 'play', jutsu: jutsus[Math.floor(Math.random() * jutsus.length)] })
  }

  // Carry both cards from their actual positions, including the two-row mobile hand.
  useLayoutEffect(() => {
    if (!revealing || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    arena.current?.querySelectorAll('.fighter').forEach((card, i) => {
      const from = origins.current[i]
      if (!from.width) return
      const to = card.getBoundingClientRect()
      const x = from.left - to.left + (from.width - to.width) / 2
      const y = from.top - to.top + (from.height - to.height) / 2
      card.animate([
        { transform: `translate(${x}px,${y}px) rotate(${i ? 7 : -7}deg) scale(${from.width / to.width})` },
        { transform: 'none' },
      ], { duration: 300, easing: 'cubic-bezier(.16,.76,.26,1)' })
    })
  }, [revealing])

  useEffect(() => {
    if (phase === 'reveal') {
      const timeout = setTimeout(() => {
        play(history[history.length - 1].jutsu)
        dispatch({ type: 'reveal' })
      }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 120 : 680)
      return () => clearTimeout(timeout)
    }
    if (phase === 'result') {
      action.current?.focus({ preventScroll: true })
      if (history.length === rounds && !recorded.current) {
        recorded.current = true
        const result = outcome(score(history))
        save(result, String((Number(read(result)) || 0) + 1))
      }
    }
    if (phase === 'end') play(outcome(score(history)))
  }, [phase, history])

  if (phase === 'end') return <Results match={match} restart={() => {
    recorded.current = false
    play('deal')
    dispatch({ type: 'restart', match: deal() })
  }}/>
  return <section className="arena" ref={arena}>
    <div className="scoreboard">
      <div>Você <b className={result && result !== 'loss' ? 'point' : ''}>{tally.player}</b></div>
      <h1>Rodada {history.length + Number(phase === 'choose')} / {rounds}</h1>
      <div><b className={result && result !== 'win' ? 'point' : ''}>{tally.rival}</b> Rival</div>
    </div>
    {phase === 'choose' ?
      <div className="table">
        <div className="opponents" aria-label={'Rival com ' + opponents.length + ' cartas'}>
          {opponents.map(n => <Back key={n.id}/>)}
        </div>
        <h2 aria-live="polite">{selected ? hand.find(n => n.id === selected)?.name : 'Escolha sua carta'}</h2>
        <div className="hand">
          {hand.map(n => <button key={n.id} aria-pressed={selected === n.id}
            onClick={() => { play(selected === n.id ? 'place' : 'pick'); dispatch({ type: 'select', id: n.id }) }}>
            <Card ninja={n}/>
            {selected === n.id && <span className="seal"><Check strokeWidth={4}/></span>}
          </button>)}
        </div>
        <button className="brush primary" disabled={!selected} onClick={duel}><Shuriken/>Duelar</button>
      </div>
      : last && <div className="duel">
        <h2 aria-live="polite" className={result}>{result ?
          ({win: 'Você venceu a rodada!', loss: 'O rival venceu a rodada', draw: 'Rodada empatada'})[result] : 'Sorteando jutsu…'}</h2>
        <div className={'clash ' + (result ? 'resolved ' + last.jutsu + ' ' + result : 'revealing')}>
          <div className="fighter player"><Card ninja={last.player} active={revealing ? undefined : last.jutsu}/></div>
          <div className="versus" aria-live="polite">
            {revealing ? <span aria-hidden="true">VS</span> : <div className={last.jutsu}>
              <SymbolOf kind={last.jutsu}/>{last.jutsu}
              <strong>{last.player[last.jutsu]} × {last.rival[last.jutsu]}</strong>
            </div>}
          </div>
          <div className="fighter rival" aria-hidden={revealing}>
            <Card ninja={last.rival} active={revealing ? undefined : last.jutsu}/>
            {revealing && <Back/>}
          </div>
          {result && <Impact kind={last.jutsu}/>}
        </div>
        <button ref={action} className="brush primary" disabled={revealing}
          onClick={() => {
            if (hand.length) play('deal', hand.length)
            dispatch({ type: 'next' })
          }}>
          {hand.length ? 'Próxima rodada' : 'Ver resultado'} <ArrowRight/>
        </button>
      </div>}
  </section>
}
