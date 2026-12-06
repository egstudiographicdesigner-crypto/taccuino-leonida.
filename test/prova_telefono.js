// Prova nel browser come un iPhone 13 (idea presa da Cupella, test/prova_telefono.py). Uso: npm run prova-telefono
// Controlla ogni sezione: nessun errore, niente che esce di lato, campi che non fanno ingrandire l'iPhone,
// e che i Presi si salvino e restino dopo aver riaperto l'app. Le foto finiscono in test/schermate/.
// Chrome non è Safari: le stesse cose vanno provate anche su un iPhone vero.
import { chromium, devices } from "./browser.js";
import { mkdirSync, readFileSync } from "node:fs";
import { avviaServer } from "./server.js";

const CARTELLA = new URL("schermate/", import.meta.url);
mkdirSync(CARTELLA, { recursive: true });
const { url, chiudi } = await avviaServer();

const problemi = [], avvisi = [], errori = [];
const controlla = (cond, testo) => { console.log((cond ? "OK  " : "NO  ") + testo); if (!cond) problemi.push(testo); };
const avvisa = (cond, testo) => { if (!cond) { console.log("--  " + testo); avvisi.push(testo); } };

const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices["iPhone 13"], serviceWorkers: "block" });
const p = await ctx.newPage();
p.on("pageerror", (e) => errori.push(e.message));
p.on("console", (m) => m.type() === "error" && errori.push(m.text()));
const vai = async (h, ms = 1200) => { await p.goto(`${url}/#${h}`); await p.waitForTimeout(ms); };
const foto = (n) => p.screenshot({ path: new URL(`telefono-${n}.png`, CARTELLA).pathname, fullPage: true });

// tutto ciò che si tocca deve rispondere al dito in un quadrato di 44 px intorno al suo centro (regola di Cupella, qui solo avviso)
const AREE = `(() => { const no = {}; const M = 21.5;
  for (const e of document.querySelectorAll(':is(#vHome, #vNote, #vPresi, #vMap, .tabs):not([hidden]) :is(button, a[href], label:has(input))')) {
    const r = e.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight) continue;
    const x = r.x + r.width / 2, y = r.y + r.height / 2;
    const suo = (px, py) => { const t = document.elementFromPoint(px, py); return t && (e === t || e.contains(t)); };
    if (!suo(x, y)) continue;
    const ok = (r.height >= 43.5 || (suo(x, y - M) && suo(x, y + M))) && (r.width >= 43.5 || (suo(x - M, y) && suo(x + M, y)));
    if (!ok) no[e.tagName.toLowerCase() + (e.className ? '.' + e.className.split(' ')[0] : '') + ' «' + e.textContent.trim().slice(0, 20) + '»'] = Math.round(r.width) + 'x' + Math.round(r.height);
  } return no; })()`;

for (const [h, vista] of [["home", "#vHome"], ["taccuino", "#vNote"], ["presi", "#vPresi"], ["mappa", "#vMap"]]) {
  await vai(h, h === "mappa" ? 2500 : 1200);
  controlla(await p.isVisible(vista), `${h}: la sezione si apre`);
  controlla(await p.evaluate("document.scrollingElement.scrollWidth <= innerWidth + 1"), `${h}: niente esce di lato (nessuno scorrimento orizzontale)`);
  const piccoli = await p.evaluate(`[...document.querySelectorAll('${vista} input[type=search], ${vista} input[type=text]')].filter(i => parseFloat(getComputedStyle(i).fontSize) < 16).map(i => i.id)`);
  controlla(piccoli.length === 0, `${h}: i campi di ricerca hanno testo di almeno 16 px (altrimenti l'iPhone ingrandisce la pagina)${piccoli.length ? ": " + piccoli : ""}`);
  const aree = await p.evaluate(AREE);
  avvisa(Object.keys(aree).length === 0, `${h}: tasti più piccoli di 44 px: ${Object.entries(aree).map(([k, v]) => `${k} ${v}`).join(", ")}`);
  await foto(h);
}

// --- Presi: si segna una voce, resta dopo aver riaperto l'app, compare in Presi e in Home
await vai("taccuino");
const voce = p.locator("#list input[data-id]").first();
const id = await voce.getAttribute("data-id");
await voce.check({ force: true });
await p.waitForTimeout(300);
const salvato = await p.evaluate(`JSON.parse(localStorage.getItem('leonida-got') || '{}')`);
controlla(typeof salvato[id] === "number" && salvato[id] > 1.7e12, "Presi: salvato in leonida-got con l'ora (timestamp)");
await p.reload(); await p.waitForTimeout(1200);
controlla(await p.locator(`#list input[data-id="${id}"]`).isChecked(), "Presi: dopo aver riaperto l'app la voce è ancora presa");
await vai("presi");
const nome = JSON.parse(readFileSync(new URL("../data.json", import.meta.url), "utf8")).find((x) => x.id === id).n;
controlla((await p.textContent("#pList")).includes(nome), `Presi: «${nome}» compare nella sezione Presi`);
await vai("home");
controlla(/^\s*1\b/.test(await p.textContent("#hProg")), "Home: il conteggio dice 1 preso");

// --- Crediti CC BY visibili sul telefono (Taccuino e pannello dei livelli della mappa)
await vai("taccuino");
controlla(await p.locator(".note a[href*='fbritoferreira']").isVisible(), "Crediti: visibili in fondo al Taccuino");
await vai("mappa", 2500); await p.tap("#blay"); await p.waitForTimeout(500);
controlla(/CC BY 4\.0/.test(await p.textContent("#layers")), "Crediti: visibili nel pannello dei livelli della mappa");
await foto("mappa-livelli");

// --- Pannelli e tastiera (docs/regole-interfaccia.md)
await p.keyboard.press("Escape"); await p.waitForTimeout(400);
controlla(await p.evaluate("document.getElementById('layers').hidden"), "Pannello dei filtri: Esc lo chiude");
await p.tap("#blay"); await p.waitForTimeout(400);
const g = await p.locator("#layers .grab").boundingBox();
await p.mouse.move(g.x + g.width / 2, g.y + 10); await p.mouse.down();
for (let i = 1; i <= 10; i++) { await p.mouse.move(g.x + g.width / 2, g.y + 10 + i * 20); await p.waitForTimeout(16); }
await p.mouse.up(); await p.waitForTimeout(400);
controlla(await p.evaluate("document.getElementById('layers').hidden"), "Pannello dei filtri: trascinato in giù si chiude");
await vai("taccuino"); await p.tap("#q"); await p.waitForTimeout(300);
controlla(await p.evaluate("document.body.dataset.tastiera === '1'"), "Mentre si scrive la barra in basso si toglie di mezzo");
await p.keyboard.press("Enter"); await p.waitForTimeout(300);
controlla(await p.evaluate("!document.body.dataset.tastiera"), "Con Invio la tastiera si chiude e la barra torna");

controlla(errori.length === 0, `Nessun errore nella pagina${errori.length ? ": " + errori.join(" · ") : ""}`);
await browser.close();
chiudi();
console.log(`\n${problemi.length ? problemi.length + " problemi" : "Tutto a posto"}${avvisi.length ? `, ${avvisi.length} avvisi (da decidere con Lele)` : ""}. Foto in test/schermate/.`);
process.exit(problemi.length ? 1 : 0);
