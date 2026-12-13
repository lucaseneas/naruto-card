import { StrictMode, useEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowLeft, ChevronLeft, ChevronRight, ExternalLink, Layers, Maximize, Minimize, ScrollText, Search, Trophy, Volume2, VolumeX, X } from 'lucide-react'
import { deck, jutsus, type Ninja } from './game.ts'
import { Card, Shuriken, SymbolOf } from './Card'
import { Arena } from './Arena'
import { muted, play, read, toggleMute } from './sound'
import '@fontsource/barlow/latin-500.css'
import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource/barlow-condensed/latin-800.css'
import './styles.css'
import './cards.css'
import './battle.css'

function Controls() {
  const [silent, setSilent] = useState(muted)
  const [full, setFull] = useState(!!document.fullscreenElement)
  useEffect(() => {
    const changed = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', changed)
    return () => document.removeEventListener('fullscreenchange', changed)
  }, [])
  return <div className="controls">
    <button className="round" aria-label={silent ? 'Ativar som' : 'Desativar som'}
      onClick={() => setSilent(toggleMute())}>{silent ? <VolumeX/> : <Volume2/>}</button>
    {document.fullscreenEnabled && <button className="round" aria-label={full ? 'Sair da tela cheia' : 'Tela cheia'}
      onClick={() => {
        play('tap')
        const change = full ? document.exitFullscreen() : document.documentElement.requestFullscreen()
        void change.catch(() => {})
      }}>{full ? <Minimize/> : <Maximize/>}</button>}
  </div>
}

function Modal({ close, children, title }: { close: () => void, children: ReactNode, title: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  function dismiss() {
    play('back')
    close()
  }
  return <dialog ref={ref} aria-label={title} onCancel={dismiss}
    onClick={e => { if (e.target === e.currentTarget) dismiss() }}>
    <div className="modal">
      <button className="round close" aria-label="Fechar" onClick={dismiss}><X/></button>
      {children}
    </div>
  </dialog>
}

function Preview({ card, close }: { card: Ninja, close: () => void }) {
  const [index, setIndex] = useState(deck.indexOf(card))
  const [direction, setDirection] = useState('')
  function move(delta: number) {
    play('turn')
    setDirection(delta > 0 ? 'forward' : 'backward')
    setIndex(i => (i + delta + deck.length) % deck.length)
  }
  return <Modal title="Detalhes da carta" close={close}>
    <div className="preview" onKeyDown={e => {
      if (e.key === 'ArrowLeft') move(-1)
      if (e.key === 'ArrowRight') move(1)
    }}>
      <button autoFocus className="round" aria-label="Carta anterior" onClick={() => move(-1)}><ChevronLeft/></button>
      <div className={direction} aria-live="polite"><Card key={index} ninja={deck[index]}/></div>
      <button className="round" aria-label="Próxima carta" onClick={() => move(1)}><ChevronRight/></button>
    </div>
  </Modal>
}

function Statistics({ close }: { close: () => void }) {
  return <Modal title="Estatísticas" close={close}>
    <div className="stats">
      <Trophy/><h2>Estatísticas</h2>
      <div>{['win','loss','draw'].map((key,i) => <span key={key}>
        <b>{Number(read(key)) || 0}</b>{['Vitórias','Derrotas','Empates'][i]}
      </span>)}</div>
      <p>Partidas concluídas neste navegador</p>
    </div>
  </Modal>
}

const highlights = [[3,1,4],[5,2,6],[9,8,7],[20,19,24],[12,10,11]]
type Inspect = { inspect: (card: Ninja) => void }

function Home({ inspect }: Inspect) {
  const [group, setGroup] = useState(0)
  const [stats, showStats] = useState(false)
  function change(index: number) {
    if (index === group) return
    play('fan')
    setGroup((index + highlights.length) % highlights.length)
  }
  return <>
    <main className="home">
      <div className="menu">
        <h1><img src="./art/title.webp" alt="Naruto Cards" draggable="false"/></h1>
        <nav>
          <a className="brush primary" href="#/game" onClick={() => play('deal')}><Shuriken/>Jogar</a>
          <a className="brush" href="#/cards" onClick={() => play('tap')}><Layers/>Coleção</a>
          <a className="brush" href="#/instructions" onClick={() => play('tap')}><ScrollText/>Como jogar</a>
        </nav>
      </div>
      <section className="showcase" aria-label="Cartas em destaque">
        <div className="fan" key={group}>
          {highlights[group].map(id => {
            const ninja = deck.find(c => c.id === id)!
            return <button key={id} onClick={() => inspect(ninja)} aria-label={'Ver ' + ninja.name}>
              <Card ninja={ninja}/>
            </button>
          })}
        </div>
        <div className="pager">
          <button aria-label="Destaques anteriores" onClick={() => change(group-1)}><ChevronLeft/></button>
          {highlights.map((_,i) => <button key={i} aria-label={'Ver grupo ' + (i+1)}
            aria-pressed={i === group} onClick={() => change(i)}><span/></button>)}
          <button aria-label="Próximos destaques" onClick={() => change(group+1)}><ChevronRight/></button>
        </div>
      </section>
    </main>
    <footer>
      <button onClick={() => {play('tap'); showStats(true)}}><Trophy/>Estatísticas</button>
      <a href="https://lucaseneas.github.io/meu-portfolio/" target="_blank" rel="noopener noreferrer">Lucas Marcovecchio <ExternalLink/></a>
    </footer>
    {stats && <Statistics close={() => showStats(false)}/>}
  </>
}

function Collection({ inspect }: Inspect) {
  const [query, setQuery] = useState('')
  const [order, setOrder] = useState('')
  const cards = deck.filter(c => c.name.toLowerCase().includes(query.trim().toLowerCase()))
  if (order === 'name') cards.sort((a,b) => a.name.localeCompare(b.name))
  const key = jutsus.find(kind => kind === order)
  if (key) cards.sort((a,b) => b[key] - a[key])
  return <main className="collection page">
    <h1>Coleção</h1>
    <div className="filters">
      <label><Search/><input placeholder="Buscar ninja" aria-label="Buscar ninja" type="search"
        value={query} onChange={event => setQuery(event.target.value)}/></label>
      <select aria-label="Ordenar cartas" value={order} onChange={event => { play('fan'); setOrder(event.target.value) }}>
        <option value="">Ordem padrão</option>
        <option value="name">Nome (A–Z)</option>
        {jutsus.map(kind => <option value={kind} key={kind}>Maior {kind}</option>)}
      </select>
      <span aria-live="polite">{cards.length} / {deck.length}</span>
    </div>
    {!cards.length && <p>Nenhum ninja encontrado. <button onClick={() => setQuery('')}>Limpar busca</button></p>}
    <div className="grid">
      {cards.map(card => <button key={card.id} onClick={() => inspect(card)}><Card ninja={card}/></button>)}
    </div>
  </main>
}

function Guide() {
  return <main className="guide page">
    <h1>Como jogar</h1>
    <div className="lesson">
      <Card ninja={deck[0]}/>
      <div>
        <h2>01 &nbsp; Escolha seu ninja</h2>
        <p>Você e o rival recebem três cartas cada, sem repetições. Escolha uma e toque em <b>Duelar</b>. Cada carta só pode ser usada uma vez.</p>
        <h2>02 &nbsp; Confira o jutsu sorteado</h2>
        <p>O jogo revela a carta do rival e sorteia um dos três atributos. Cada um vale de 1 a 10.</p>
        <div className="legend">{jutsus.map(kind => <span key={kind} className={kind}><SymbolOf kind={kind}/>{kind}</span>)}</div>
        <p>Por exemplo, Naruto tem 9 em ninjutsu. Se esse for o sorteio, ele vence uma carta com 8. As estrelas indicam a força do melhor atributo e não dão pontos extras.</p>
        <h2>03 &nbsp; Some os pontos</h2>
        <p>O maior valor ganha um ponto. Se forem iguais, os dois pontuam. Quem tiver mais pontos após três rodadas vence. O jogo também pode terminar empatado.</p>
        <a className="brush primary" href="#/game" onClick={() => play('deal')}><Shuriken/>Jogar</a>
      </div>
    </div>
  </main>
}

function App() {
  const [route, setRoute] = useState(location.hash)
  const [card, setCard] = useState<Ninja | null>(null)
  const [leave, setLeave] = useState(false)
  const game = route === '#/game'
  const home = !game && route !== '#/cards' && route !== '#/instructions'
  useEffect(() => {
    const navigate = () => {
      setRoute(location.hash)
      setCard(null)
      setLeave(false)
      window.scrollTo(0,0)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  function inspect(ninja: Ninja) { play('pick'); setCard(ninja) }
  return <div className={home ? 'start' : 'inside'}>
    <div className="scenery" aria-hidden="true">
      {home && <><i/><i/><i/><i/><i/></>}
    </div>
    <header>
      {!home && (game ? <button className="simple" onClick={() => { play('tap'); setLeave(true) }}><ArrowLeft/>Sair</button>
        : <a className="simple" href="#/" onClick={() => play('back')}><ArrowLeft/>Menu</a>)}
      <Controls/>
    </header>
    {game ? <main className="game"><Arena/></main> : route === '#/cards' ? <Collection inspect={inspect}/>
      : route === '#/instructions' ? <Guide/> : <Home inspect={inspect}/>}
    {card && <Preview card={card} close={() => setCard(null)}/>}
    {leave && <Modal title="Sair da partida" close={() => setLeave(false)}>
      <div className="stats">
        <h2>Sair da partida?</h2>
        <p>Ao sair, você volta ao menu e perde o progresso desta partida.</p>
        <button className="brush primary" onClick={() => { play('back'); setLeave(false) }}>Continuar</button>
        <a href="#/" className="simple" onClick={() => play('back')}>Sair da partida</a>
      </div>
    </Modal>}
  </div>
}

createRoot(document.getElementById('root')!).render(<StrictMode><App/></StrictMode>)
