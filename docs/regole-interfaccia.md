# Regole di movimento, tocco e telefono

Prese da Cupella (`docs/ux-motion-rules.md`) e tenute solo le parti che valgono anche qui. Valgono per **ogni modifica dell'interfaccia**; se una richiesta va contro una di queste regole, Claude lo dice prima di farla. Stile, colori e icone restano decisioni di Lele.

Alcune regole le controlla `npm run prova-telefono`.

## 1. Movimento

- Tasti, switch e piccoli elementi: circa 150 ms. Tendine e avvisi: circa 220 ms. Pannelli dal basso: circa 260 ms.
- Una sola curva, in apertura e in chiusura: `cubic-bezier(0.23, 1, 0.32, 1)`. **Mai `ease-in`.**
- Si animano solo `transform` e `opacity` (più i colori negli stati premuti). Mai `width`, `height`, `top`, `left`, `margin`.
- Un movimento si può sempre interrompere: il dito prende il pannello anche mentre si apre.
- Chi ha «riduci movimento» sul telefono non vede animazioni (`prefers-reduced-motion`).

## 2. Telefono e PWA (prima di tutto Safari su iPhone)

- **Trascinare:** ciò che si afferra (la mappa, la maniglia dei pannelli) ha `touch-action: none`; gli elenchi che scorrono `pan-y`; tutto il resto `manipulation`.
- **Sfondo fermo:** con un pannello aperto la pagina sotto non scorre; ogni zona che scorre dentro un pannello ha `overscroll-behavior: contain`.
- **Stato premuto:** `-webkit-tap-highlight-color: transparent` e, al suo posto, uno stato `:active` visibile su ogni cosa che si tocca.
- **Hover:** solo dentro `@media (hover: hover) and (pointer: fine)`.
- **Safe area:** `viewport-fit=cover` e `env(safe-area-inset-*)` per barre, pannelli e avvisi.
- **Dito:** area di tocco minima **44×44 px**. Se la grafica è più piccola si allarga solo l'area (`::after` invisibile), non il disegno. Oggi i filtri a pillola sono alti 38–40 px: la prova lo segnala come avviso, decide Lele.
- **Campi:** testo di almeno 16 px, altrimenti l'iPhone ingrandisce la pagina (controllato dalla prova).
- **Niente di lato:** nessuna pagina deve scorrere in orizzontale, tranne le file di filtri fatte apposta (controllato dalla prova).

## 3. Prima di dire «fatto»

1. `npm test` verde.
2. `npm run prova-telefono` verde (gli avvisi si leggono e si decidono con Lele).
3. `npm run anteprima` e anteprima mostrata a Lele.
4. Provato col dito su un iPhone vero quando la modifica riguarda gesti o mappa: le prove sul PC usano Chrome, non Safari.
