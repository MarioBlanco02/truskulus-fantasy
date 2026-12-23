// Prueba rápida de la app con jugadores inventados: python3 build.py --ficticio && node scripts/prueba.mjs
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const reales = JSON.parse(fs.readFileSync("data.json", "utf8")).jugadores, web = fs.readFileSync("site-prueba/index.html", "utf8");
const fallos = [], ok = (n, v) => { console.log(v ? "bien " : "FALLO", n); if (!v) fallos.push(n); };
ok("sin nombres reales", !reales.some((j) => web.includes(`"${j.apellido}"`) || (j.alias && web.includes(`"${j.alias}"`)) || web.includes(`"userId": ${j.userId}`)));

const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 } }), errores = [];
p.on("pageerror", (e) => errores.push(e.message));
await p.goto("file://" + path.resolve("site-prueba/index.html"));
await p.waitForSelector("[data-tab=home]");
for (const t of ["home", "lineup", "market", "rank", "league"]) {
  if (!(await p.$(`[data-tab=${t}]`))) continue;
  await p.evaluate((t) => { tab = t; render(); }, t);
  ok("pantalla " + t, await p.evaluate(() => document.getElementById("app").innerText.length > 150 && document.documentElement.scrollWidth <= innerWidth));
}
for (const v of ["fant", "jor", "cards", "reg"]) {
  await p.evaluate((v) => { tab = "rank"; rankView = v; render(); }, v);
  ok("ranking " + v, await p.evaluate(() => document.getElementById("app").innerText.length > 80));
}
ok("fichas", await p.evaluate(() => P.length > 0 && P.every((q) => profile(q.id).length > 200)));
ok("puntos calculados", await p.evaluate(() => P.some((q) => q.fant > 0) && P.every((q) => Number.isFinite(q.fant) && Number.isFinite(q.value))));
ok("carta", await p.evaluate(async () => { const m = PLAYED.find((x) => bestOfRound(x.jornada).length); return (await cardImage(bestOfRound(m.jornada)[0], m.jornada, 1)).url.length > 5000; }));
ok("sin errores " + errores.join(" · "), !errores.length);
await b.close();
process.exit(fallos.length ? 1 : 0);
