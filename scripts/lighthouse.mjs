/* Protocolo de medición del laboratorio de la semana 12 (Core Web Vitals).

   Uso (con la app de producción ya corriendo: npm run build && npm start):
     node scripts/lighthouse.mjs <etiqueta> [repeticiones] [perfil]
     npm run medir -- antes
     npm run medir -- despues 3 mobile

   Mide Inicio (/) y About (/about), N veces cada una (3 por defecto), con
   Lighthouse en modo navegación, categoría Performance y el perfil Mobile por
   defecto de Lighthouse (Moto G Power simulado, Slow 4G y CPU 4x más lenta,
   con throttling simulado). Cada corrida abre un Chrome headless nuevo con
   perfil limpio: sin extensiones ni caché de la corrida anterior.

   Guarda en docs/lighthouse-semana-12/<etiqueta>-<perfil>/ el informe HTML de
   cada corrida y un resumen.json con todas las mediciones (sin ocultar la
   variación) y los promedios. */

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import lighthouse from "lighthouse";
import * as chromeLauncher from "chrome-launcher";

const BASE = process.env.MEDIR_URL ?? "http://localhost:3000";
const PAGINAS = [
  { nombre: "inicio", ruta: "/" },
  { nombre: "about", ruta: "/about" },
];

const etiqueta = process.argv[2];
const repeticiones = Number(process.argv[3] ?? 3);
const perfil = process.argv[4] ?? "mobile";
if (!etiqueta || !["mobile", "desktop"].includes(perfil) || !(repeticiones > 0)) {
  console.error("Uso: node scripts/lighthouse.mjs <etiqueta> [repeticiones=3] [mobile|desktop]");
  process.exit(1);
}

const carpeta = join("docs", "lighthouse-semana-12", `${etiqueta}-${perfil}`);
await mkdir(carpeta, { recursive: true });

const OPORTUNIDADES = [
  "render-blocking-insight", "render-blocking-resources",
  "unused-javascript", "unused-css-rules", "legacy-javascript-insight", "legacy-javascript",
  "font-display-insight", "font-display", "image-delivery-insight",
  "lcp-discovery-insight", "lcp-breakdown-insight", "cls-culprits-insight",
  "network-dependency-tree-insight", "third-parties-insight", "bootup-time", "mainthread-work-breakdown",
];

const redondear = (n, d = 0) => Math.round(n * 10 ** d) / 10 ** d;
const promedio = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;

const resumen = {
  etiqueta,
  perfil,
  fecha: new Date().toISOString(),
  base: BASE,
  lighthouse: null,
  chrome: null,
  modo: "Build de producción (next build && next start)",
  paginas: {},
};

for (const pagina of PAGINAS) {
  const corridas = [];
  for (let i = 1; i <= repeticiones; i++) {
    const chrome = await chromeLauncher.launch({ chromeFlags: ["--headless=new", "--no-first-run"] });
    try {
      const flags = {
        port: chrome.port,
        output: ["html"],
        onlyCategories: ["performance"],
        logLevel: "error",
        ...(perfil === "desktop" ? { formFactor: "desktop", screenEmulation: { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false }, throttling: { rttMs: 40, throughputKbps: 10240, cpuSlowdownMultiplier: 1, requestLatencyMs: 0, downloadThroughputKbps: 0, uploadThroughputKbps: 0 } } : {}),
      };
      const resultado = await lighthouse(`${BASE}${pagina.ruta}`, flags);
      const lhr = resultado.lhr;
      // El HTML ya incluye el informe completo (se abre en el navegador).
      const [html] = resultado.report;
      await writeFile(join(carpeta, `${pagina.nombre}-${i}.html`), html);

      resumen.lighthouse = lhr.lighthouseVersion;
      resumen.chrome = lhr.environment.hostUserAgent.match(/Chrome\/[\d.]+/)?.[0] ?? lhr.environment.hostUserAgent;
      const a = lhr.audits;
      // Lighthouse 13: el nodo LCP va en el insight de desglose del LCP.
      const desglose = a["lcp-breakdown-insight"]?.details?.items ?? [];
      const lcpElemento = desglose.find((item) => item.type === "node");
      const fases = desglose.find((item) => item.type === "table")?.items ?? [];
      const corrida = {
        corrida: i,
        score: Math.round(lhr.categories.performance.score * 100),
        fcp_ms: redondear(a["first-contentful-paint"].numericValue),
        lcp_ms: redondear(a["largest-contentful-paint"].numericValue),
        tbt_ms: redondear(a["total-blocking-time"].numericValue),
        cls: redondear(a["cumulative-layout-shift"].numericValue, 3),
        si_ms: redondear(a["speed-index"].numericValue),
        lcp_elemento: lcpElemento ? `${lcpElemento.nodeLabel} (${lcpElemento.selector})` : null,
        lcp_fases_ms: Object.fromEntries(fases.map((f) => [f.subpart, redondear(f.duration)])),
        oportunidades: OPORTUNIDADES
          .filter((id) => a[id] && a[id].score !== null && a[id].score < 1 && a[id].scoreDisplayMode !== "notApplicable")
          .map((id) => ({ id, titulo: a[id].title, valor: a[id].displayValue ?? "" })),
      };
      corridas.push(corrida);
      console.log(`${pagina.nombre} #${i}: score ${corrida.score} · LCP ${corrida.lcp_ms} ms · CLS ${corrida.cls} · TBT ${corrida.tbt_ms} ms`);
    } finally {
      await chrome.kill();
    }
  }
  resumen.paginas[pagina.nombre] = {
    url: `${BASE}${pagina.ruta}`,
    corridas,
    promedio: {
      score: redondear(promedio(corridas.map((c) => c.score)), 1),
      lcp_ms: redondear(promedio(corridas.map((c) => c.lcp_ms))),
      cls: redondear(promedio(corridas.map((c) => c.cls)), 3),
      tbt_ms: redondear(promedio(corridas.map((c) => c.tbt_ms))),
      fcp_ms: redondear(promedio(corridas.map((c) => c.fcp_ms))),
    },
  };
}

await writeFile(join(carpeta, "resumen.json"), JSON.stringify(resumen, null, 2));
console.log(`\nResumen en ${join(carpeta, "resumen.json")}`);
for (const [nombre, p] of Object.entries(resumen.paginas)) {
  console.log(`${nombre}: promedio LCP ${p.promedio.lcp_ms} ms · CLS ${p.promedio.cls} · TBT ${p.promedio.tbt_ms} ms · score ${p.promedio.score}`);
}
