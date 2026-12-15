// Piccolo server per provare l'app, preso da Cupella (test/avvia.py) e riscritto in JavaScript.
// A differenza di "python3 -m http.server":
// - dice al browser di non tenere copie dei file (Cache-Control: no-store), così dopo ogni modifica il telefono
//   prende la versione nuova di TUTTI i file insieme;
// - dà solo i file dell'app: mai .git, CLAUDE.md, scripts/, docs/, test/ (chi è sulla stessa Wi-Fi non deve poterli scaricare);
// - manda le stesse intestazioni di sicurezza che useremo quando l'app sarà online.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

export const RADICE = fileURLToPath(new URL("../", import.meta.url));

const TIPI = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json", ".png": "image/png", ".svg": "image/svg+xml", ".webp": "image/webp",
};

// i file che l'app usa davvero; tutto il resto risponde 404
const FILE_APP = new Set(["/index.html", "/sw.js", "/data.json", "/map.json", "/manifest.webmanifest",
  "/icon.svg", "/icon-180.png", "/icon-192.png", "/icon-512.png"]);
export function pubblico(indirizzo) {
  let p;
  try { p = path.posix.normalize(decodeURIComponent(new URL(indirizzo, "http://x").pathname)); } catch { return null; }
  if (p === "/") p = "/index.html";
  if (FILE_APP.has(p)) return p;
  if (/^\/img\/a\d\.webp$/.test(p)) return p; // le foto dei veicoli
  if (p.startsWith("/tiles/") && !p.includes("/.") && /\.(webp|json)$/.test(p)) return p;
  return null;
}

export const INTESTAZIONI = {
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "X-Frame-Options": "DENY",
  "Content-Security-Policy": "frame-ancestors 'none'",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), hid=()",
};

export function avviaServer(porta = 0, host = "127.0.0.1") {
  const srv = createServer(async (req, res) => {
    const p = req.method === "GET" || req.method === "HEAD" ? pubblico(req.url) : null;
    if (!p) { res.writeHead(404, INTESTAZIONI).end("Non trovato"); return; }
    try {
      const dati = await readFile(path.join(RADICE, p));
      res.writeHead(200, { ...INTESTAZIONI, "Content-Type": TIPI[path.extname(p)] || "application/octet-stream" });
      res.end(req.method === "HEAD" ? undefined : dati);
    } catch {
      res.writeHead(404, INTESTAZIONI).end("Non trovato");
    }
  });
  return new Promise((ok) => srv.listen(porta, host, () => ok({
    url: `http://${host === "0.0.0.0" ? "127.0.0.1" : host}:${srv.address().port}`,
    porta: srv.address().port,
    chiudi: () => srv.close(),
  })));
}
