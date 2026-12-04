# Note per Claude

- L'utente è Lele e scrive in italiano: rispondi in italiano. Tutti i testi dell'app sono in italiano.
- L'app si usa soprattutto dal telefono. Dopo ogni modifica controlla la versione telefono (per esempio con Playwright e `devices['iPhone 13']`) e mostrala.
- È un'app statica, senza build: `index.html` contiene CSS e JavaScript. Per provarla: `python3 -m http.server 8000`.
- Sezioni (hash nell'URL): `#home`, `#taccuino`, `#presi`, `#mappa`.
- Chiavi in localStorage: `leonida-got` (i Presi; i valori sono timestamp, i punti presenti solo sulla mappa hanno id `m:<id>`), `leonida-log` (attività recente), `leonida-layers`, `leonida-maphide`, `leonida-base` (sfondo `game` oppure `open`), `leonida-view`. Non cambiarne il formato senza una migrazione, altrimenti si perdono i Presi.
- Coordinate della mappa: x = gx/32 + 512, y = 512 − gy/32 (gx e gy sono metri nel gioco). Sia i punti sia i due sfondi usano queste unità.
- Tasselli GTADB: `tiles/game/{z}/{by},{bx}.webp`, blocchi da 8×8 tasselli (2048 px), z da 0 a 5. L'elenco è in `tiles/game/index.json`.
- Quando cambi i file in cache, aggiorna il nome della cache in `sw.js` (`leonida-vN`).
- Lo stile grafico e le icone li decide Lele (vedi `docs/icone.md`). Tieni i colori nelle variabili CSS in `:root`.
- Le licenze delle fonti sono in `CREDITS.md`: i crediti CC BY devono restare visibili nell'app.
