# Taccuino di Leonida

Taccuino e mappa interattiva di GTA 6, pensati per il telefono. Contiene auto, garage, covi, codici delle casseforti, look, vestiti, carte e collezionabili. Ogni voce si può segnare come "Presa" e aprire sulla mappa.

È un'app web installabile (PWA): si apre nel browser e, una volta messa online, si può aggiungere alla schermata Home del telefono e usare anche offline.

## Sezioni

- **Home**: apre il Taccuino, mostra quanto hai preso per categoria, gli ultimi presi, l'attività recente e gli aggiornamenti.
- **Taccuino**: ricerca e filtri sulle 784 voci. Le auto hanno la foto.
- **Presi**: tutto quello che hai segnato come preso.
- **Mappa**: tutta Leonida con 7.513 punti (802 veicoli con foto), filtri per gruppo e per tipo, due sfondi a scelta.

I "Presi" vengono salvati nel browser del dispositivo (localStorage).

## Cosa c'è nella cartella

| File o cartella | Cosa contiene |
|---|---|
| `index.html` | Tutta l'app: grafica (CSS) e funzionamento (JavaScript) |
| `data.json` | Le voci del Taccuino. Il campo `p` elenca i punti collegati sulla mappa |
| `map.json` | I punti della mappa, i tipi, i gruppi e i nomi delle zone |
| `img/a0.webp` … `a3.webp` | Le foto dei veicoli, raccolte in 4 fogli da 15×14 riquadri |
| `tiles/game/` | Sfondo "Mappa del gioco" (GTADB), livelli di zoom da 0 a 5 |
| `tiles/day/`, `tiles/night/` | Sfondo "Mappa stradale libera" (Open GTA 6 Map), giorno e notte |
| `manifest.webmanifest`, `sw.js`, `icon-*.png` | Le parti che rendono l'app installabile e utilizzabile offline |
| `scripts/` | Script usati per collegare il Taccuino alla mappa e per preparare i tasselli |
| `docs/icone.md` | Elenco delle 81 icone da scegliere |
| `docs/regole-interfaccia.md` | Regole di movimento, tocco e telefono da seguire a ogni modifica |
| `test/` | Prove automatiche, anteprima del telefono e server per provarla |
| `.claude/skills/` | Skill di lavoro per Claude (le stesse di Cupella) |
| `.github/` | Prove che partono da sole su GitHub a ogni invio |

## Provarla sul computer

Serve un piccolo server locale, perché aprendo il file con un doppio clic il browser blocca il caricamento dei dati:

```
npm run avvia
```

Poi apri http://localhost:8000 nel browser; dal telefono, sulla stessa Wi-Fi, l'indirizzo che compare nel terminale.

## Prove

- `npm test`: controlla dati, mappa, icone, service worker e crediti.
- `npm run prova-telefono`: prova l'app in un iPhone 13 simulato.
- `npm run anteprima`: crea `test/schermate/anteprima.html`, con tutte le sezioni viste dal telefono.

## Metterla online (GitHub Pages)

Vai su Settings → Pages, scegli "Deploy from a branch", poi il ramo `main` e la cartella `/ (root)`. Dopo un minuto l'app è raggiungibile su `https://<utente>.github.io/taccuino-leonida/`.

Nota: con un piano GitHub gratuito, Pages pubblica solo i repository pubblici.

## Fonti e licenze

Vedi [CREDITS.md](CREDITS.md).
