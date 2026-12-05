# Laboratorio semana 12 — Core Web Vitals, Lighthouse y React DevTools

Guía de Laboratorio de Experiencias Web Inmersivas. Producto auditado: Wayra Academy en Next.js 15 App Router (rama `semana-12-nextjs`). Mejoras aplicadas en la rama `mejora-performance`.

## 1. Objetivo

Medir la carga, la interacción y la estabilidad visual de **Inicio (`/`)** y **About (`/about`)**, relacionar los hallazgos con sus causas, aplicar una mejora de bajo riesgo respaldada por evidencia y comparar con el mismo protocolo. No se reconstruyen páginas ni layouts.

## 2. Entorno y protocolo reproducible

| Dato | Valor |
|---|---|
| Fecha | 5 de diciembre de 2026 |
| Equipo | Windows 10 Pro, Intel Core i7-13700 (24 hilos) |
| Navegador | Google Chrome 158.0.8127.108, headless, perfil limpio en cada corrida |
| Herramienta | Lighthouse 13.7.0, el mismo motor del panel Lighthouse de DevTools, desde `scripts/lighthouse.mjs` |
| Modo | Navegación, solo la categoría **Performance** |
| Dispositivo | **Mobile** por defecto de Lighthouse: Moto G Power simulado, Slow 4G (150 ms RTT, 1,6 Mbps) y CPU 4× más lenta, con throttling simulado |
| Aplicación | **Build de producción** (`npm run build && npm start`, puerto 3000), no `npm run dev` |
| Repeticiones | 3 corridas por página y escenario, sin descartar ninguna |

Para reproducir:

```
npm run build
npm start                      # en otra terminal
npm run medir -- antes         # o «despues», «despues2»…
```

Cada corrida guarda su informe HTML en `docs/lighthouse-semana-12/<escenario>-mobile/`, y `resumen.json` reúne las 3 corridas, los promedios, el elemento LCP y las oportunidades.

Las mediciones de un escenario nunca coincidieron en el tiempo con una compilación u otra medición, para que no compitieran por el CPU. Cada escenario se midió con su propio build.

## 3. Registro de resultados (Mobile)

LCP en milisegundos. Score de Performance por corrida. CLS fue 0 en las 18 corridas.

| Escenario | LCP 1 | LCP 2 | LCP 3 | Promedio | CLS | Score | Notas |
|---|---|---|---|---|---|---|---|
| Inicio antes | 2927 | 2929 | 2780 | **2879** | 0 | 95 / 94 / 95 | FCP 1,39 s; TBT 58 / 79 / 61 ms; LCP = texto del hero |
| About antes | 2778 | 2779 | 2780 | **2779** | 0 | 95 / 95 / 95 | FCP 1,39 s; TBT 51 / 51 / 4 ms; LCP = intro de la página |
| Inicio después (mejora 1) | 2716 | 2713 | 2707 | **2712** | 0 | 96 / 96 / 96 | FCP **0,76 s**; el LCP casi no cambia |
| About después (mejora 1) | 756 | 2708 | 2708 | 2057 | 0 | 100 / 96 / 96 | La corrida 1 eligió como LCP el logo del encabezado (variación, ver 4) |
| Inicio después (mejora 2) | 757 | 757 | 756 | **757** | 0 | 100 / 100 / 100 | LCP = FCP; TBT 11 / 61 / 8 ms |
| About después (mejora 2) | 756 | 755 | 755 | **755** | 0 | 100 / 100 / 100 | LCP = FCP; TBT 9 / 13 / 11 ms |

**INP:** no aparece en una prueba de laboratorio de navegación porque no hay interacción real. Se registra el **TBT** como indicador diagnóstico. No equivale al INP: el TBT mide bloqueo del hilo principal durante la carga, y el INP mide la respuesta a interacciones reales.

**Variación:** dentro de cada escenario el LCP varía muy poco (menos de 150 ms), porque el throttling es simulado. El TBT varía más (de 4 a 79 ms), según cómo coinciden las tareas largas. La corrida 1 de About tras la mejora 1 es un caso atípico, y no se ocultó: Lighthouse eligió otro elemento LCP. Ese caso dio la pista para la mejora 2.

El perfil Desktop no se midió; la guía lo deja como opcional, «si hay tiempo».

## 4. Diagnóstico

### Hallazgo 1 — Hoja de Google Fonts que bloquea el renderizado

La auditoría **render-blocking** marcaba `fonts.googleapis.com/css2?family=Geist…` con unos 786 ms, y estimaba 650–800 ms de ahorro en FCP y LCP. La hoja de un dominio externo exigía una conexión nueva y bloqueaba la primera pintura (FCP 1,39 s).

### Hallazgo 2 — Animación de entrada que retrasa el registro del LCP

Tras corregir las fuentes, **el FCP bajó a 0,76 s pero el LCP siguió en 2,71 s**: el texto ya estaba en pantalla y el LCP se anotaba casi 2 s después. La clave fue la corrida atípica: cuando el LCP fue el logo del encabezado, que está *fuera* del contenedor animado, el LCP fue igual al FCP.

El contenido de cada página (`.pagina-animada`) y el hero entraban con animaciones que parten de `opacity: 0`. Chrome no considera como LCP un elemento invisible en su primera pintura, y los cuadros siguientes de la animación ocurren en el compositor sin registrar una pintura nueva. El LCP quedaba entonces atado a una pintura posterior, que en la simulación cae después de descargar el JavaScript.

### Hallazgo 3 — JavaScript no usado y JavaScript heredado (propuesta)

- **unused-javascript:** unos 32 KiB del chunk compartido `984-*.js`.
- **legacy-javascript:** unos 12 KiB de polyfills en `255-*.js`.

Lighthouse estima un ahorro de 150 a 250 ms de LCP, pero tras la mejora 2 el LCP ya no depende del JavaScript. No se intervino: requiere analizar el bundle (`@next/bundle-analyzer`) y ajustar `browserslist`, que tiene más riesgo y menos impacto actual.

### Matriz de diagnóstico

| Evidencia | Problema | Causa hipotética | Mejora | Prioridad |
|---|---|---|---|---|
| render-blocking ~786 ms; FCP 1,39 s | Primera pintura tardía | `<link>` a la hoja de Google Fonts, de otro dominio | `next/font/google`: fuente del mismo dominio, sin CSS externo, con fallback `size-adjust` | Alta — **aplicada (mejora 1)** |
| FCP 0,76 s pero LCP 2,71 s; LCP = FCP solo cuando el elemento estaba fuera del contenedor animado | LCP alto con el contenido ya visible | Keyframes `entrada-pagina` y `entrada-hero` desde `opacity: 0` | Conservar solo el desplazamiento (`transform`) | Alta — **aplicada (mejora 2)** |
| unused-javascript 32 KiB; legacy-javascript 12 KiB | JavaScript de más | Dependencias compartidas por todas las rutas y polyfills por defecto | Analizar el bundle y ajustar `browserslist` | Baja — propuesta |
| Profiler: `CuentaRegresiva` vuelve a dibujarse 1 vez por segundo (~1,5 ms) | Renders periódicos | `setInterval` del contador | Ninguna: es su función, está aislado y es barato | Ninguna — documentado |

## 5. React DevTools (Profiler)

Se registraron los *commits* de React con la API `<Profiler>`, la misma que alimenta la pestaña Profiler de React DevTools. Para eso se envolvieron de forma temporal, en `npm run dev`, el encabezado, la página, el carrusel, la cuenta regresiva y el botón Favorito. La instrumentación no quedó en el código.

| Situación | Componentes que se vuelven a dibujar | Tiempo |
|---|---|---|
| Carga (hidratación) | Montaje de cada uno; `Encabezado` 2 actualizaciones (lectura del tema guardado y `useMontado`) | — |
| Reposo, 5 s | Solo `CuentaRegresiva`, 5 veces (una por segundo) | ~1,5 ms cada una |
| Clic en «Quitar/Agregar a favoritos» | **Solo `BotonFavorito`** | 0,4 ms |

**Hallazgo:** el clic en Favorito no vuelve a dibujar el encabezado, la tarjeta ni la página. La tarjeta es un Server Component y el botón es la única isla de cliente (`useFavoritos` con `useSyncExternalStore`). El render periódico de `CuentaRegresiva` es esperado y está aislado. **No se añadió memoización:** no hay renders innecesarios que lo justifiquen, como pide la guía.

**Captura para la entrega:** abrir `npm run dev` en Chrome con React Developer Tools, ir a Components y seleccionar `BotonFavorito` (props `id` y `titulo`). En Profiler, grabar, hacer clic en el botón, detener la grabación y capturar el *flamegraph*: el único componente resaltado debe ser `BotonFavorito`.

## 6. Mejora y comparación

| Métrica (promedio Mobile) | Antes | Mejora 1 (next/font) | Mejora 2 (+ animación) |
|---|---|---|---|
| FCP Inicio / About | 1390 / 1392 ms | 756 / 755 ms | 757 / 755 ms |
| **LCP Inicio** | **2879 ms** | 2712 ms | **757 ms** |
| **LCP About** | **2779 ms** | 2057 ms (con el caso atípico) | **755 ms** |
| CLS | 0 | 0 | 0 |
| TBT Inicio / About | 66 / 35 ms | 48 / 19 ms | 27 / 11 ms |
| Score Inicio / About | 94,7 / 95 | 96 / 97,3 | 100 / 100 |

- **Mejora 1** (commit `7c16cbe`). Problema: la hoja de fuentes bloqueaba el renderizado. Hipótesis: servirla desde el mismo dominio adelanta FCP y LCP. Resultado: **mejoró mucho una métrica (FCP −46 %) y casi nada la otra (LCP −6 %)**, justo el caso que la guía pide discutir. El cuello de botella del LCP era otro.
- **Mejora 2** (commit `e83ab02`). Problema, evidencia e hipótesis en el hallazgo 2. Resultado: el LCP pasa a ser igual al FCP en las 6 corridas (−74 % frente a la línea base). El CLS sigue en 0. La entrada conserva su desplazamiento.
- **Limitación encontrada:** en Windows, Next 15.5 no genera los `<link rel="preload">` de `next/font`. El plugin busca la ruta `/next-font-loader/` con barras normales y Windows usa `\`. Las fuentes se sirven desde el propio dominio y sin bloquear, pero sin precarga. En Linux, donde se suele desplegar, sí se precargarían.

## 7. Preguntas de cierre

1. **¿Lighthouse alto garantiza rapidez percibida por todos?** No. Es una prueba de laboratorio con un dispositivo y una red simulados. Los usuarios reales tienen otros equipos, redes, cachés y extensiones, e interactúan con la página. Los umbrales se evalúan en el percentil 75 de datos de campo (CrUX/RUM). Además, el score pondera métricas: con 95 de score el LCP estaba fuera del umbral.
2. **¿Por qué repetir pruebas?** Porque cada corrida varía (tareas largas, red, CPU, elección del elemento LCP). Con una sola corrida no se distingue una mejora real de la variación. Aquí, la corrida atípica de About habría hecho parecer que la mejora 1 bajaba el LCP de About a 0,76 s.
3. **¿Diferencia entre INP y TBT?** El INP es una métrica de campo: la latencia entre una interacción real (clic, tecla, toque) y la siguiente pintura, en toda la visita. El TBT es de laboratorio: la suma del tiempo que las tareas largas (más de 50 ms) bloquean el hilo principal entre FCP y TTI durante la carga. Un TBT bajo sugiere buen INP, pero no lo garantiza.
4. **¿Qué hallazgo impacta más al usuario y qué evidencia lo respalda?** La animación de entrada desde `opacity: 0`. Con el texto ya pintado a 0,76 s, el LCP registrado seguía en 2,7 s. Al quitar solo la opacidad, el LCP bajó a 0,76 s en las 6 corridas. Como el FCP no cambió, el efecto se atribuye a ese cambio.
5. **¿La arquitectura Next.js por sí sola garantiza rendimiento?** No. Next.js ayuda: Server Components, HTML prerenderizado, `next/font`, `next/image`, división del código. Pero la línea base ya era Next.js y tenía un LCP de 2,9 s, por decisiones propias: una hoja de fuentes externa y una animación CSS. El rendimiento se mide y se corrige.

## 8. Evidencias

- Informes Lighthouse: `docs/lighthouse-semana-12/antes-mobile/`, `despues-mobile/` y `despues2-mobile/` (3 HTML por página y `resumen.json`).
- Commits: `4b46a27` (protocolo y línea base), `7c16cbe` (mejora 1) y `e83ab02` (mejora 2), en la rama `mejora-performance`.
- Pendiente del equipo: capturas del panel Lighthouse antes y después, captura del Profiler (sección 5) y el video de 3 a 5 minutos.
