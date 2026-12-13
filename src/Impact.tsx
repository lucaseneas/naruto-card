import type { Jutsu } from './game.ts'

// Draw the strokes in pairs around the point of contact.
function Stroke({ kind }: { kind: Jutsu }) {
  switch (kind) {
    case 'ninjutsu':
      return <>
        <path d="M-20 1Q32-37 117-37L94-28Q197-40 260-142Q224-58 163-36Q252-57 285-128Q273-52 206-24Q261-40 302-80C236 25 139-22 72 8L90 0Q35 8-7 32Z"/>
        <path d="M131-45Q194-70 196-127Q219-103 191-78Q238-119 223-164Q268-92 131-45M251-40Q305-67 318-116Q320-68 251-40M288-120Q278-148 304-161Q290-137 288-120"/>
        <path fill="#fff1a7" d="M-12 5Q67-20 112-19L94-13Q187-17 230-58Q206-18 143-14Q213-18 234-25Q161-5 78-2Z"/>
      </>
    case 'taijutsu':
      return <>
        <path d="M-8 12L96-48 84-34 247-128 171-68 379-133 177-47 217-45 89-11 149-12 0 15ZM53-35L159-128 124-86 192-151 139-83ZM170 10L375-7 297 10 312 4ZM264-110L383-176 328-136Z"/>
        <path fill="#f3fcff" d="M-5 12L182-88 138-55 296-102 146-42 174-44 76-13 104-17ZM142-90L217-163 180-119Z"/>
        <path d="M276-81L327-91 295-80ZM211 24L252 16 226 27ZM81-74L96-99 94-84ZM315-103L345-101 319-97Z"/>
      </>
    case 'genjutsu':
      return <>
        <path d="M-25-94C85-118 181-105 349-29C258-58 116 159-75 81C138 131 203-47 297-35C182-84 68-93-25-94Z"/>
        <path d="M134-115Q249-101 376-29Q256-86 134-115M315-6Q280-16 219 39Q277-33 315-6"/>
        <path fill="#eddbff" d="M214 12Q151 87 36 94Q141 76 214 12M317-40Q193-90 115-87Q205-94 317-40"/>
        <circle cx="277" cy="-2" r="6"/>
      </>
  }
}

export function Impact({ kind }: { kind: Jutsu }) {
  return <svg className="impact" aria-hidden="true" viewBox="-400 -200 800 400" fill="var(--hue)">
    <g className="strokes">
      <Stroke kind={kind}/>
      <g transform="rotate(180)"><Stroke kind={kind}/></g>
    </g>
    {kind === 'genjutsu' && <g fill="none" stroke="currentColor">
      <circle r="126" strokeWidth="4" strokeDasharray="255 7 110 24"/>
      <circle r="143" strokeWidth="1.5"/>
      <circle r="168" strokeWidth="7" strokeDasharray="165 56 50 258"/>
    </g>}
  </svg>
}
