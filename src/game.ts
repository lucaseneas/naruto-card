export const jutsus = ['ninjutsu', 'taijutsu', 'genjutsu'] as const
export type Jutsu = typeof jutsus[number]
export type Ninja = Readonly<{ id: number, name: string } & Record<Jutsu, number>>
export const deck: readonly Ninja[] = [
  { id: 1, name: 'Naruto Uzumaki', ninjutsu: 9, taijutsu: 8, genjutsu: 2 },
  { id: 2, name: 'Itachi Uchiha', ninjutsu: 10, taijutsu: 7, genjutsu: 9 },
  { id: 3, name: 'Sasuke Uchiha', ninjutsu: 10, taijutsu: 9, genjutsu: 7 },
  { id: 4, name: 'Kakashi Hatake', ninjutsu: 8, taijutsu: 7, genjutsu: 6 },
  { id: 5, name: 'Madara Uchiha', ninjutsu: 10, taijutsu: 8, genjutsu: 9 },
  { id: 6, name: 'Sakura Haruno', ninjutsu: 4, taijutsu: 7, genjutsu: 3 },
  { id: 7, name: 'Shikamaru Nara', ninjutsu: 6, taijutsu: 5, genjutsu: 4 },
  { id: 8, name: 'Hinata Hyuga', ninjutsu: 5, taijutsu: 8, genjutsu: 4 },
  { id: 9, name: 'Rock Lee', ninjutsu: 3, taijutsu: 9, genjutsu: 2 },
  { id: 10, name: 'Neji Hyuga', ninjutsu: 5, taijutsu: 8, genjutsu: 3 },
  { id: 11, name: 'Tenten', ninjutsu: 4, taijutsu: 6, genjutsu: 2 },
  { id: 12, name: 'Ino Yamanaka', ninjutsu: 5, taijutsu: 5, genjutsu: 3 },
  { id: 13, name: 'Choji Akimichi', ninjutsu: 4, taijutsu: 6, genjutsu: 2 },
  { id: 14, name: 'Kiba Inuzuka', ninjutsu: 5, taijutsu: 7, genjutsu: 2 },
  { id: 15, name: 'Shino Aburame', ninjutsu: 6, taijutsu: 6, genjutsu: 3 },
  { id: 16, name: 'Temari', ninjutsu: 6, taijutsu: 7, genjutsu: 3 },
  { id: 17, name: 'Kankuro', ninjutsu: 6, taijutsu: 7, genjutsu: 3 },
  { id: 18, name: 'Gaara', ninjutsu: 8, taijutsu: 7, genjutsu: 4 },
  { id: 19, name: 'Jiraiya', ninjutsu: 9, taijutsu: 8, genjutsu: 7 },
  { id: 20, name: 'Tsunade', ninjutsu: 7, taijutsu: 9, genjutsu: 6 },
  { id: 21, name: 'Orochimaru', ninjutsu: 10, taijutsu: 6, genjutsu: 9 },
  { id: 22, name: 'Tobirama Senju', ninjutsu: 9, taijutsu: 8, genjutsu: 5 },
  { id: 23, name: 'Hashirama Senju', ninjutsu: 10, taijutsu: 9, genjutsu: 6 },
  { id: 24, name: 'Minato Namikaze', ninjutsu: 10, taijutsu: 9, genjutsu: 7 },
  { id: 25, name: 'Killer B', ninjutsu: 9, taijutsu: 9, genjutsu: 3 },
  { id: 26, name: 'Might Guy', ninjutsu: 5, taijutsu: 10, genjutsu: 3 },
]

export const rounds = 3
export type Round = { player: Ninja, rival: Ninja, jutsu: Jutsu }
export type Match = {
  hand: Ninja[]
  opponents: Ninja[]
  history: Round[]
  phase: 'choose' | 'reveal' | 'result' | 'end'
  selected: number | null
}

export function deal(random = Math.random): Match {
  const pile = [...deck]
  const draw = () => pile.splice(Math.floor(random() * pile.length), 1)[0]
  return {
    hand: Array.from({ length: rounds }, draw),
    opponents: Array.from({ length: rounds }, draw),
    history: [],
    phase: 'choose',
    selected: null,
  }
}

export function score(history: Round[]) {
  let player = 0, rival = 0
  for (const round of history) {
    const a = round.player[round.jutsu], b = round.rival[round.jutsu]
    if (a >= b) player++
    if (a <= b) rival++
  }
  return { player, rival }
}

export function outcome({ player, rival }: ReturnType<typeof score>) {
  return player > rival ? 'win' : player < rival ? 'loss' : 'draw'
}

type Action =
  | { type: 'select', id: number }
  | { type: 'play', jutsu: Jutsu }
  | { type: 'reveal' | 'next' }
  | { type: 'restart', match: Match }

export function transition(match: Match, action: Action): Match {
  const { phase, hand, opponents, selected, history } = match
  switch (action.type) {
    case 'select':
      if (phase !== 'choose' || !hand.some(c => c.id === action.id)) return match
      return { ...match, selected: selected === action.id ? null : action.id }
    case 'play': {
      const player = hand.find(c => c.id === selected)
      if (phase !== 'choose' || !player || !opponents.length) return match
      return {
        hand: hand.filter(c => c !== player),
        opponents: opponents.slice(1),
        history: [...history, { player, rival: opponents[0], jutsu: action.jutsu }],
        phase: 'reveal',
        selected: null,
      }
    }
    case 'reveal':
      return phase === 'reveal' ? { ...match, phase: 'result' } : match
    case 'next':
      return phase === 'result' ? { ...match, phase: hand.length ? 'choose' : 'end' } : match
    case 'restart':
      return action.match
  }
}
