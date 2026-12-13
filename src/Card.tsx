import { Eye, Flame, Star } from 'lucide-react'
import { jutsus, type Jutsu, type Ninja } from './game.ts'

export function Shuriken() {
  return <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
    <path fillRule="evenodd" d="M17 0Q15 9 23 10L32 17Q23 15 22 23L15 32Q17 23 9 22L0 15Q9 17 10 9ZM16 12a4 4 0 1 0 0 8 4 4 0 1 0 0-8"/>
  </svg>
}

export function SymbolOf({ kind }: { kind: Jutsu }) {
  if (kind === 'ninjutsu') return <Flame fill="currentColor" />
  if (kind === 'genjutsu') return <Eye strokeWidth={3} />
  return <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">
    <path d="M3 9V5q2-3 4 0v5H5zm5 1V3q2-3 4 0v7zm5-1V4q2-3 4 0v7h-3zm5 2V6q2-3 4 0v5q-2 2-4 0M3 11h9q2 3-1 4H7v1h4q4-1 3-4l4 1 4-1-2 5-3 3v3H7v-3L2 15z"/>
  </svg>
}

function Village({ id }: { id: number }) {
  if ([16,17,18].includes(id)) return <path d="M13 5H35L26 24L35 42H13L22 24Z" />
  if (id === 25) return <path d="M3 30L15 18Q25 12 23 22L17 30M19 18L27 10Q38 3 35 15L25 27M33 18Q47 11 42 21L26 37Q13 45 19 31" />
  if (id === 21) return <path d="M29 30V6L39 18M29 30a10 7 -25 1 1-1-3" />
  return <path d="M37 9L46 3M32 10C18 4 11 18 3 35L22 40C43 44 47 15 31 11C17 8 12 30 25 31C33 32 35 21 28 20L25 21M14 15L13 5L22 10" />
}

export function Card({ ninja, active }: { ninja: Ninja, active?: Jutsu }) {
  const { id, name, ninjutsu, taijutsu, genjutsu } = ninja
  const stars = Math.max(ninjutsu, taijutsu, genjutsu) >= 9 ? 5 : Math.max(ninjutsu, taijutsu, genjutsu) >= 7 ? 4 : 3
  return <span className="card">
    <span className="frame">
      <img className="art" src={'./art/' + id + '.webp'} alt="" loading="lazy" draggable="false" />
      <span className="crest">
        <svg viewBox="0 0 48 48" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><Village id={id}/></svg>
      </span>
      <span className="rank" aria-label={stars + ' estrelas'}>
        {Array.from({ length: stars }, (_, i) => <Star key={i} fill="currentColor"/>)}
      </span>
      <span className="name">{name}</span>
      <span className="skills">
        {jutsus.map(kind => <span key={kind} className={kind + (active === kind ? ' lit' : '')}>
          <SymbolOf kind={kind}/><b>{ninja[kind]}</b><small>{kind}</small>
        </span>)}
      </span>
      <span className="ornament" />
    </span>
  </span>
}

export function Back() {
  return <span className="card back" aria-label="Carta oculta">
    <span className="frame"><Shuriken /></span>
  </span>
}
