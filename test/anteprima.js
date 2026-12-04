// Anteprima dell'app vista da un iPhone 13: fotografa le sezioni e le mette affiancate in test/schermate/anteprima.html.
// Uso: npm run anteprima      (le immagini sono dentro la pagina, quindi il file si apre da solo, senza server)
import { chromium, devices } from "./browser.js";
import { mkdirSync, writeFileSync } from "node:fs";
import { avviaServer } from "./server.js";

const CARTELLA = new URL("schermate/", import.meta.url);
mkdirSync(CARTELLA, { recursive: true });
const { url, chiudi } = await avviaServer();

// cosa fotografare: sezione, didascalia, eventuale azione prima della foto, pagina intera o solo lo schermo
const VISTE = [
  { h: "home", nome: "Home" },
  { h: "home", nome: "Home · più in basso", prima: async (p) => { await p.evaluate(() => scrollTo(0, 900)); await p.waitForTimeout(300); } },
  { h: "taccuino", nome: "Taccuino" },
  { h: "taccuino", nome: "Taccuino · una voce presa", prima: async (p) => {
      await p.locator("#list input[data-id]").first().check({ force: true }); await p.evaluate(() => scrollTo(0, 420)); await p.waitForTimeout(300);
    } },
  { h: "presi", nome: "Presi" },
  { h: "mappa", nome: "Mappa" },
  { h: "mappa", nome: "Mappa · un punto", prima: async (p) => {
      await p.fill("#mq", "ratface"); await p.waitForTimeout(300); await p.locator("#mres button").first().click(); await p.waitForTimeout(700);
    } },
  { h: "mappa", nome: "Mappa · filtri", prima: async (p) => { await p.tap("#blay"); await p.waitForTimeout(500); } },
];

const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices["iPhone 13"], serviceWorkers: "block" });
const pagina = await ctx.newPage();
const errori = [];
pagina.on("pageerror", (e) => errori.push(e.message));
pagina.on("console", (m) => m.type() === "error" && errori.push(m.text()));

const foto = [];
for (const [i, v] of VISTE.entries()) {
  await pagina.goto(`${url}/#${v.h}`);
  await pagina.waitForTimeout(v.h === "mappa" ? 2500 : 1200);
  if (v.prima) await v.prima(pagina);
  const png = await pagina.screenshot({ fullPage: !!v.intera });
  writeFileSync(new URL(`${String(i + 1).padStart(2, "0")}-${v.h}.png`, CARTELLA), png);
  foto.push({ nome: v.nome, dati: png.toString("base64") });
}
await browser.close();
chiudi();

const ora = new Date().toLocaleString("it-IT", { timeZone: "Europe/Rome", dateStyle: "short", timeStyle: "short" });
const html = `<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Anteprima telefono · Taccuino di Leonida</title>
<style>
body{margin:0;background:#0d0719;color:#f6eefe;font:15px/1.4 system-ui,sans-serif;padding:20px}
h1{font-size:18px;margin:0 0 4px}p{margin:0 0 20px;color:#b9a8d6}
.riga{display:flex;gap:28px;overflow-x:auto;align-items:flex-start;padding-bottom:12px}
figure{margin:0;flex:0 0 auto;width:300px}
.tel{border:10px solid #000;border-radius:38px;overflow:hidden;background:#000;box-shadow:0 0 0 2px #3a2a5a}
.tel img{display:block;width:100%}
figcaption{margin-top:8px;font-weight:700;text-align:center}
</style></head><body>
<h1>Taccuino di Leonida · iPhone 13</h1>
<p>Aggiornata il ${ora}. ${errori.length ? "Errori nella pagina: " + errori.join(" · ") : "Nessun errore nella pagina."}</p>
<div class="riga">${foto.map((f, i) => `<figure><div class="tel"><img alt="${f.nome}" src="data:image/png;base64,${f.dati}"></div><figcaption>${i + 1}. ${f.nome}</figcaption></figure>`).join("")}</div>
</body></html>`;
writeFileSync(new URL("anteprima.html", CARTELLA), html);
console.log(`Anteprima pronta: test/schermate/anteprima.html (${foto.length} viste)${errori.length ? ", errori: " + errori.join(" · ") : ""}`);
