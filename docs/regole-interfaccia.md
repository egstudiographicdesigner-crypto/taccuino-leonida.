# Regole di interfaccia

Prese da Cupella (`docs/ux-motion-rules.md`) e adattate al Taccuino. Valgono per **ogni modifica dell'interfaccia**; se una richiesta va contro una di queste regole, Claude lo dice prima di farla. Stile, colori e icone restano decisioni di Lele.

I valori stanno una volta sola, come token, in `:root` dentro `index.html`: nel resto del CSS si usano i token, mai numeri sparsi. Alcune regole le controlla `npm run prova-telefono`.

## 1. Aspetto (deciso da Lele il 4/12/2026)

- **Stile Grim Open Space** con i colori GTA: rosa Vice `--pink`, arancio tramonto `--orange`, turchese `--teal` su notte indaco.
- **Cielo dietro tutta l'app** (`.cielo`): sfuma dal viola all'arancio, con stelle in alto e sole, palme e skyline in fondo. Resta fermo mentre si scorre.
- **Tutte le schede sono di vetro**: `--glass` con `backdrop-filter: blur(20px) saturate(1.5)` e bordo `--glass-line`. Pannelli della mappa e ricerca usano il vetro più pieno `--glass-forte`, la barra in basso `--glass-barra`, perché ci passa sotto il testo. Chi ha «riduci trasparenza» vede il vetro pieno.
- **Barra in basso**: vetro che galleggia, larga al massimo 464 px, staccata dai bordi di 8 px (più la safe area). La sezione attiva si riconosce solo dalla scritta e dall'icona rosa, senza riquadro intorno (Lele, 4/12/2026).
- Titoli in Anton, testi in Manrope.

## 2. Movimento

| Cosa | Token | Durata |
|---|---|---|
| Tasti, switch, stati premuti | `--t-tocco` | 150 ms |
| Tendine, indicatori, pannello che si chiude, barra che si toglie | `--t-menu` | 220 ms |
| Pannelli che si aprono, entrata delle sezioni | `--t-pannello` | 260 ms |

- Una sola curva: `--ease` = `cubic-bezier(0.23, 1, 0.32, 1)`. **Mai `ease-in`.**
- Si animano solo `transform` e `opacity` (più i colori negli stati premuti).
- Un movimento si può sempre interrompere: un pannello che si apre si può già trascinare.
- Con «riduci movimento» non ci sono animazioni (regola unica in fondo al CSS; i pannelli si chiudono subito).

## 3. Spazi

- Scala fissa: **4, 8, 12, 16, 24, 32, 48, 64 px** (`--s-4` … `--s-64`) per `padding`, `margin` e `gap`.
- Non sono spazi, quindi restano liberi: altezze dei tasti, raggi (`--r-s`, `--r-m`, `--r-l`, `--r-xl`), bordi, misure dei caratteri.

## 4. Componenti

| Serve | Si usa |
|---|---|
| Acceso / spento, «Preso», filtri della mappa | switch (`.sw` / `.krow` con `.tr`), **sempre a sinistra** del testo. Mai caselle quadrate |
| 2–4 scelte brevi | segmenti (`.seg`), come lo sfondo della mappa |
| Pannello dal basso | `.sheet` con `openS` / `closeS` / `trascina`: entra dal basso, si chiude con ✕, con Esc o trascinandolo in giù dalla maniglia; galleggia sopra la barra |
| Tendina | risultati della ricerca sulla mappa (`.res`) |

## 5. Tocco, tastiera e telefono (prima di tutto Safari su iPhone)

- **Dito:** area minima **44×44 px** (`--dito`).
- **Stato premuto:** niente lampeggio grigio di iOS; ogni tasto si stringe appena (`scale(.96)`, le schede `.98`).
- **Hover:** solo dentro `@media (hover: hover) and (pointer: fine)`.
- **Trascinare:** la mappa e la maniglia dei pannelli hanno `touch-action: none`; tutto il resto `manipulation`; le zone che scorrono dentro un pannello hanno `overscroll-behavior: contain`.
- **Campi:** testo di almeno 16 px; tasto Invio «Cerca» (`enterkeyhint`); Invio chiude la tastiera.
- **Tastiera del telefono:** mentre si scrive la barra in basso scende e sparisce, poi torna.
- **Tastiera del computer:** Esc chiude pannelli e tendina; nella ricerca della mappa freccia giù entra nei risultati, su e giù si muovono, Invio apre il primo. Il fuoco entra nel pannello che si apre e torna dov'era quando si chiude. Bordo rosa visibile su tutto ciò che ha il fuoco.
- **Safe area:** `viewport-fit=cover` ed `env(safe-area-inset-*)` per barra, pannelli e testate.
- **Niente di lato:** nessuna pagina scorre in orizzontale, tranne le file di filtri fatte apposta.

## 6. Prima di dire «fatto»

1. `npm test` verde.
2. `npm run prova-telefono` verde.
3. `npm run anteprima` e anteprima mostrata a Lele.
4. Provato col dito su un iPhone vero quando la modifica riguarda gesti o mappa: le prove sul PC usano Chrome, non Safari.
