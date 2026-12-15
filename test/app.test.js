// Prove veloci, senza browser: dati, mappa, app installabile, crediti. Uso: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { pubblico } from "./server.js";

const radice = new URL("../", import.meta.url);
const leggi = (p) => readFileSync(new URL(p, radice), "utf8");
const json = (p) => JSON.parse(leggi(p));
const indice = leggi("index.html");
const D = json("data.json");
const M = json("map.json");

test("Taccuino: 784 voci, ognuna con categoria, nome e id unico", () => {
  assert.equal(D.length, 784);
  const ids = new Set();
  for (const x of D) {
    assert.ok(x.t && x.n && x.id, `voce incompleta: ${JSON.stringify(x).slice(0, 80)}`);
    assert.ok(!ids.has(x.id), `id ripetuto: ${x.id}`);
    ids.add(x.id);
    assert.ok(Array.isArray(x.c), `${x.id}: i codici (c) devono essere un elenco`);
  }
});

test("Taccuino: le categorie sono quelle dei filtri dell'app", () => {
  const cats = indice.match(/const CATS=\[(.*?)\]/)[1].split(",").map((s) => s.replace(/'/g, "")).filter((c) => c !== "Tutto");
  for (const x of D) assert.ok(cats.includes(x.t), `${x.id}: categoria sconosciuta «${x.t}»`);
});

test("Mappa: 7.513 punti, con tipo esistente e dentro Leonida", () => {
  assert.equal(M.pts.length, 7513);
  const tipi = M.kinds.map((k) => k[0]);
  assert.equal(new Set(M.pts.map((p) => p[0])).size, M.pts.length, "id dei punti ripetuti");
  for (const [id, k, x, y] of M.pts) {
    assert.ok(M.kinds[k], `${id}: tipo ${k} che non esiste`);
    // coordinate in unità della mappa: x = gx/32 + 512, y = 512 − gy/32 (vedi CLAUDE.md)
    assert.ok(x >= 0 && x <= 1024 && y >= 0 && y <= 1024, `${id}: fuori mappa (${x}, ${y})`);
  }
  for (const k of M.kinds) assert.ok(M.groups.includes(k[3]), `tipo ${k[0]} con gruppo sconosciuto ${k[3]}`);
  assert.equal(new Set(tipi).size, tipi.length);
});

test("Carte: i set completi hanno tutte le loro carte, gli altri lo dicono", () => {
  const conta = (s) => D.filter((x) => x.t === "Carte" && x.s === s && !x.n.startsWith("Altre ")).length;
  assert.equal(conta("Delights Dancers"), 18);
  assert.equal(conta("Backyard Wrestling"), 12);
  assert.equal(conta("Nine1Nine Dancers"), 36);
  for (const s of ["Liberty City Swingers", "Liberty City Penetrators", "Liberty City Wrath", "America's Next Top Hooker"]) {
    const altre = D.find((x) => x.s === s && x.n.startsWith("Altre "));
    assert.ok(altre, `${s}: manca la voce "Altre N carte"`);
    assert.equal(conta(s) + Number(altre.n.match(/Altre (\d+)/)[1]), 24, `${s}: le carte non tornano a 24`);
  }
});

test("Foto dei veicoli: ogni codice punta a un riquadro che esiste nei fogli img/a0-a3.webp", () => {
  const ok = (c) => { const [a, i] = String(c).split(".").map(Number); return a >= 0 && a <= 3 && i >= 0 && i < 15 * 14 && existsSync(new URL(`img/a${a}.webp`, radice)); };
  const conFoto = M.pts.filter((p) => p[8]);
  assert.ok(conFoto.length > 700, `solo ${conFoto.length} veicoli con foto`);
  for (const p of conFoto) assert.ok(ok(p[8]), `${p[0]}: foto «${p[8]}» non valida`);
  const auto = D.filter((x) => (x.t === "Auto" || x.t === "Randy") && x.img);
  assert.ok(auto.length >= 59, `solo ${auto.length} auto del Taccuino con foto`);
  for (const x of auto) assert.ok(ok(x.img), `${x.id}: foto «${x.img}» non valida`);
  assert.match(indice, /const sprite=/, "index.html non sa ritagliare le foto dai fogli");
});

test("Ogni voce del Taccuino porta a punti che esistono sulla mappa", () => {
  const punti = new Set(M.pts.map((p) => p[0]));
  for (const x of D) for (const p of x.p || []) assert.ok(punti.has(p), `${x.id} → ${p} non c'è in map.json`);
});

test("Sfondi: ogni tassello elencato c'è davvero", () => {
  const g = json("tiles/game/index.json");
  const elenco = Array.isArray(g) ? g : Object.values(g).flat();
  assert.ok(elenco.length > 0);
  const t = json("tiles/index.json");
  for (const [stile, nomi] of Object.entries(t)) for (const n of nomi) assert.ok(existsSync(new URL(`tiles/${stile}/${n}.webp`, radice)), `manca tiles/${stile}/${n}.webp`);
});

test("App installabile: manifest e icone con le misure giuste", () => {
  assert.match(indice, /<link rel="manifest" href="manifest\.webmanifest"/);
  const m = json("manifest.webmanifest");
  assert.equal(m.lang, "it");
  assert.equal(m.display, "standalone");
  for (const ic of m.icons) {
    const png = readFileSync(new URL(ic.src, radice));
    assert.equal(png.toString("latin1", 1, 4), "PNG", ic.src);
    const [l, a] = ic.sizes.split("x").map(Number);
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [l, a], `${ic.src}: misura scritta nel manifest diversa da quella vera`);
  }
});

test("Service worker: nome della cache leonida-vN e tutti i file in copia esistono", () => {
  const sw = leggi("sw.js");
  assert.match(sw, /const V='leonida-v\d+';/, "il nome della cache deve restare leonida-vN (si aumenta N quando cambiano i file)");
  const shell = JSON.parse(sw.match(/const SHELL=(\[.*?\]);/)[1].replace(/'/g, '"'));
  for (const f of shell) if (f !== "./") assert.ok(existsSync(new URL(f, radice)), `sw.js tiene in copia ${f}, che non esiste`);
});

test("Le chiavi salvate nel telefono restano quelle di sempre (altrimenti si perdono i Presi)", () => {
  for (const k of ["leonida-got", "leonida-log", "leonida-layers", "leonida-maphide", "leonida-base", "leonida-view"]) {
    assert.ok(indice.includes(`'${k}'`), `la chiave ${k} non c'è più in index.html: serve una migrazione`);
  }
});

test("Crediti CC BY presenti nell'app (GTADB e Open GTA 6 Map)", () => {
  assert.match(indice, /map\.gtadb\.org/);
  assert.match(indice, /github\.com\/fbritoferreira\/gta6/);
  assert.match(indice, /CC BY 4\.0/);
  assert.match(leggi("CREDITS.md"), /CC BY 4\.0/);
});

test("I colori stanno nelle variabili di :root", () => {
  const css = indice.match(/<style>([\s\S]*?)<\/style>/)[1];
  assert.match(css, /:root\{[^}]*--ink:[^}]*--glass:/);
  assert.match(css, /:root\[data-theme=light\]\{/);
});

test("Il server di prova dà solo i file dell'app", () => {
  for (const ok of ["/", "/index.html", "/data.json", "/sw.js", "/tiles/game/0/0,0.webp", "/tiles/index.json", "/img/a0.webp", "/img/a3.webp"]) assert.ok(pubblico(ok), ok);
  for (const no of ["/.git/config", "/CLAUDE.md", "/scripts/build-links.py", "/test/server.js", "/docs/icone.md", "/tiles/../.git/HEAD", "/%2e%2e/etc/passwd", "/package.json", "/img/../CLAUDE.md", "/img/x.png"]) assert.equal(pubblico(no), null, no);
});
