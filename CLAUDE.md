# Note per Claude

- L'utente è Lele e scrive in italiano: rispondi in italiano. Tutti i testi dell'app sono in italiano.
- L'app si usa soprattutto dal telefono. Dopo ogni modifica controlla la versione telefono e mostrala a Lele: `npm run anteprima` crea `test/schermate/anteprima.html` con tutte le sezioni viste da un iPhone 13, affiancate.
- È un'app statica, senza build: `index.html` contiene CSS e JavaScript. Per provarla: `npm run avvia` (oppure `python3 -m http.server 8000`).
- Sezioni (hash nell'URL): `#home`, `#taccuino`, `#presi`, `#mappa`.
- Chiavi in localStorage: `leonida-got` (i Presi; i valori sono timestamp, i punti presenti solo sulla mappa hanno id `m:<id>`), `leonida-log` (attività recente), `leonida-layers`, `leonida-maphide`, `leonida-base` (sfondo `game` oppure `open`), `leonida-view`. Non cambiarne il formato senza una migrazione, altrimenti si perdono i Presi.
- Coordinate della mappa: x = gx/32 + 512, y = 512 − gy/32 (gx e gy sono metri nel gioco). Sia i punti sia i due sfondi usano queste unità.
- Tasselli GTADB: `tiles/game/{z}/{by},{bx}.webp`, blocchi da 8×8 tasselli (2048 px), z da 0 a 5. L'elenco è in `tiles/game/index.json`.
- Foto dei veicoli: in `map.json` il nono campo di un punto (e il campo `img` di una voce di `data.json`) è un codice "foglio.indice", per esempio `2.37`: riquadro 37 di `img/a2.webp`. Ogni foglio è una griglia 15×14 di riquadri 256×144; `sprite()` in `index.html` li ritaglia con `background-position`.
- Quando cambi i file in cache, aggiorna il nome della cache in `sw.js` (`leonida-vN`).
- Lo stile grafico e le icone li decide Lele (vedi `docs/icone.md`). Tieni i colori nelle variabili CSS in `:root`.
- A ogni modifica dell'interfaccia segui `docs/regole-interfaccia.md` (movimento, tocco, telefono); se una richiesta va contro quelle regole, dillo prima di farla.
- Le licenze delle fonti sono in `CREDITS.md`: i crediti CC BY devono restare visibili nell'app.

## Come si lavora qui (preso da Cupella)

- Prima di ogni modifica si prende il codice più recente: `git fetch` e, se il ramo remoto è andato avanti, `git pull`. Se il pull non va liscio ci si ferma e si dice a Lele cosa c'è, senza scartare niente.
- Prima si propone, poi si modifica: per le modifiche non banali si riassume cosa cambia e quali file tocca, e si parte dopo il sì di Lele. Le correzioni puntuali che Lele chiede già nel dettaglio si fanno subito.
- Una modifica alla volta, un commit per ciascuna, su un ramo diverso da `main`. Si unisce in `main` solo dopo il sì di Lele per quella unione.
- A ogni modifica si aggiornano i documenti che la raccontano (`README.md`, questo file, `docs/`), nello stesso commit.
- Nessun testo che arriva da fuori (dati, ricerca) va dentro `innerHTML` senza passare da `esc()`.
- Mai scrivere nel repository password, chiavi o token. Se ne servono, vanno in un file `.env` fuori da Git.
- Non fare `git push --force`, non cancellare file o rami senza chiedere.

## Prove

- `npm test`: prove veloci senza browser (dati del Taccuino, punti e tasselli della mappa, manifest e icone, service worker, chiavi salvate, crediti, server di prova).
- `npm run prova-telefono`: l'app in un iPhone 13 simulato. Ogni sezione si apre senza errori e senza scorrere di lato, i campi non fanno ingrandire l'iPhone, i Presi si salvano e restano, i crediti si vedono. I tasti sotto i 44 px sono solo avvisi. Foto in `test/schermate/`.
- `npm run anteprima`: le sezioni affiancate in `test/schermate/anteprima.html`, da mostrare a Lele.
- Su GitHub (scheda Actions) partono da sole a ogni invio, insieme a gitleaks che cerca segreti in tutta la storia (`.github/workflows/prove.yml`). Dependabot tiene aggiornate le azioni.
- Playwright non è una dipendenza del progetto: si usa quello installato sul computer (`test/browser.js`).

Ordine di lavoro per ogni correzione: prova che va in rosso → correzione → `npm test` e `npm run prova-telefono` verdi → anteprima a Lele → commit sul ramo.

## Skill di lavoro

In `.claude/skills/` ci sono 7 skill di Matt Pocock, le stesse di Cupella (origine in `.claude/skills/FONTE.md`). Sono in inglese, ma si lavora e si scrive in italiano.

- **Correggere un bug** → `diagnosing-bugs`: prima una prova che va in rosso proprio su quel bug, poi la causa e la correzione; la prova resta.
- **Cambiare comportamento** → `tdd`: una prova alla volta, prima rossa e poi verde. Qui si usa `node:test` con `node:assert/strict` (gli esempi della skill sono in TypeScript/Jest).
- **Prima di una modifica grande o poco chiara** → `/grill-me` (usa `grilling`): domande a giri, ognuna con la risposta consigliata.
- **Rivedere la struttura del codice** → `/improve-codebase-architecture`, solo su richiesta di Lele; si appoggia a `codebase-design` e `domain-modeling`.
