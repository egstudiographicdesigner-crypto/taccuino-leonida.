// Avvia l'app sul PC per provarla anche dal telefono (stessa rete Wi-Fi). Uso: npm run avvia   (Ctrl+C per fermare)
// Da usare solo sulla rete di casa.
import { networkInterfaces } from "node:os";
import { avviaServer } from "./server.js";

const porta = Number(process.argv[2]) || 8000;
await avviaServer(porta, "0.0.0.0");
const rete = Object.values(networkInterfaces()).flat().find((i) => i && i.family === "IPv4" && !i.internal)?.address || "indirizzo-del-PC";
console.log(`Il Taccuino è acceso.\n  Sul PC:       http://localhost:${porta}\n  Sul telefono: http://${rete}:${porta}\nCtrl+C per fermare.`);
