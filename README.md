# Naruto Cards

Jogo de cartas para um jogador, em português, feito com React, TypeScript e Vite.

## Como jogar

Cada lado recebe três ninjas diferentes do mesmo baralho. Escolha um ninja e clique em **Duelar**. A carta do rival é revelada e um dos atributos é sorteado entre ninjutsu, taijutsu e genjutsu. O valor maior ganha um ponto. Se os valores forem iguais, os dois ganham um ponto. Após três rodadas, vence quem tiver mais pontos.

- Na **Coleção**, busque por nome, ordene por atributo e clique para ampliar uma carta.
- O ícone de som alterna os efeitos de áudio. O histórico de vitórias, derrotas e empates e a preferência de som ficam neste navegador.
- As animações respeitam a preferência do sistema por movimento reduzido.

## Desenvolvimento

Use Node.js 22.18 ou posterior e npm.

```sh
npm ci
npm run dev
```

| Comando | Função |
| --- | --- |
| `npm test` | Executa os testes do motor de jogo com o test runner do Node |
| `npm run build` | Verifica os tipos e gera a versão de produção em `dist/` |
| `npm run preview` | Serve a última compilação localmente |
| `npm run deploy` | Compila e publica `dist/` na branch `gh-pages` do remoto configurado |

As rotas usam fragmentos (`#/game`, `#/cards`, `#/instructions`) para permitir recarregar a página em hospedagem estática, inclusive em subpastas como `/naruto-card/`.

## Estrutura

- [game.ts](src/game.ts) reúne os 26 ninjas, o sorteio, as transições e a pontuação. Os IDs correspondem aos arquivos em [public/art](public/art).
- [Arena.tsx](src/Arena.tsx) controla a apresentação das rodadas e dos resultados.
- [Card.tsx](src/Card.tsx) desenha as duas faces da carta. As estrelas indicam a maior nota do ninja. Notas de 9 a 10 rendem cinco estrelas, 7 a 8 rendem quatro e as demais rendem três.
- [sound.ts](src/sound.ts) reproduz os efeitos de [foley.mp3](src/foley.mp3) com Web Audio a partir da primeira interação. Cada par em `clips` indica o início e a duração em segundos. O arquivo combina percussão e cordas sintetizadas com amostras editadas de [Casino Audio](https://kenney.nl/assets/casino-audio), [Impact Sounds](https://kenney.nl/assets/impact-sounds) e [RPG Audio](https://kenney.nl/assets/rpg-audio), de Kenney ([CC0](https://creativecommons.org/publicdomain/zero/1.0/)).
- [Impact.tsx](src/Impact.tsx) desenha os traços de cada jutsu. A virada da carta e o impacto são animados em [battle.css](src/battle.css).
- [main.tsx](src/main.tsx) reúne menu, controles, coleção e instruções.

A arte das cartas foi adaptada a partir das referências do projeto. Kiba, Shino, Temari, Gaara, Orochimaru, Tobirama, Hashirama e Might Guy são representados por técnicas, objetos ou companheiros. Não há chamadas a provedores de imagens durante as partidas.

Projeto de fã de [Lucas Marcovecchio](https://lucaseneas.github.io/meu-portfolio/).
