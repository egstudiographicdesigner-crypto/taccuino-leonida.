// Playwright senza dipendenze nel progetto: si usa quello già installato sul computer (o su GitHub, vedi .github/workflows/prove.yml).
// "import" non guarda le cartelle globali, "require" sì: per questo passa da createRequire.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
export const { chromium, devices } = require("playwright");
