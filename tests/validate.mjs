#!/usr/bin/env node
/* Validazione del dataset dei proverbi: schema, id univoci, temi validi, campi pieni. */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(readFileSync(join(root, "data", "proverbs.json"), "utf8"));

const THEMES = ["soldi", "amore", "famiglia", "lavoro", "amici", "pazienza", "furbizia", "cibo", "vita"];
const errors = [];
const ids = new Set();
const texts = new Set();

if (!Array.isArray(data)) errors.push("Il dataset non è un array.");
if (Array.isArray(data) && data.length < 90) errors.push(`Troppo pochi proverbi: ${data.length} (minimo 90).`);

for (const [i, p] of (Array.isArray(data) ? data : []).entries()) {
  const where = `voce #${i} (${p && p.id ? p.id : "senza id"})`;
  if (!p || typeof p !== "object") { errors.push(`${where}: non è un oggetto.`); continue; }
  for (const field of ["id", "text", "translation", "meaning", "source"]) {
    if (typeof p[field] !== "string" || !p[field].trim()) errors.push(`${where}: campo "${field}" vuoto o mancante.`);
  }
  if (typeof p.id === "string") {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id)) errors.push(`${where}: id non valido (minuscole e trattini).`);
    if (ids.has(p.id)) errors.push(`${where}: id duplicato.`);
    ids.add(p.id);
  }
  if (typeof p.text === "string") {
    const key = p.text.trim().toLowerCase();
    if (texts.has(key)) errors.push(`${where}: testo duplicato.`);
    texts.add(key);
  }
  if (!Array.isArray(p.themes) || p.themes.length === 0) {
    errors.push(`${where}: themes vuoto.`);
  } else {
    for (const t of p.themes) if (!THEMES.includes(t)) errors.push(`${where}: tema non valido "${t}".`);
  }
  if (!Array.isArray(p.tags) || p.tags.length === 0 || p.tags.some((t) => typeof t !== "string" || !t.trim())) {
    errors.push(`${where}: tags vuoto o non valido.`);
  }
  if (typeof p.spicy !== "boolean") errors.push(`${where}: spicy deve essere true/false.`);
}

const themeCounts = Object.fromEntries(THEMES.map((t) => [t, 0]));
for (const p of Array.isArray(data) ? data : []) {
  for (const t of p.themes || []) if (t in themeCounts) themeCounts[t]++;
}
for (const [t, n] of Object.entries(themeCounts)) {
  if (n < 8) errors.push(`Tema "${t}" troppo scarno: ${n} proverbi (minimo 8).`);
}

if (errors.length) {
  console.error(`FAIL — ${errors.length} problemi nel dataset:`);
  for (const e of errors) console.error(" - " + e);
  process.exit(1);
}
const spicy = data.filter((p) => p.spicy).length;
console.log(`OK — ${data.length} proverbi validi (${spicy} "nonna vera"), temi: ` +
  Object.entries(themeCounts).map(([t, n]) => `${t}=${n}`).join(", "));
