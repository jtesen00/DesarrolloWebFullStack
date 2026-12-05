# Semana 12 — Next.js App Router: rutas, layouts y Server/Client Components

Guía de Trabajo, Desarrollo Web Full Stack Frontend. Rama: `semana-12-nextjs`.

Entorno: Node.js v24.14.0 · npm 11.21.3 · Next.js 15.5.29 · React 19 · TypeScript 5.9 · ESLint 9 (`next/core-web-vitals`, `next/typescript`).

## Ficha de arquitectura

### Archivos y rutas

| Ruta | Archivo | Componente | Por qué |
|---|---|---|---|
| (todas) | `src/app/layout.tsx` | **Servidor** | `<html>`, `<body>`, metadata común, script del tema, encabezado y pie. Se conserva entre páginas: solo cambia `{children}`. |
| (todas) | `src/app/template.tsx` | **Servidor** | Se recrea en cada navegación: animación de entrada y efectos de ruta (foco al `<h1>`). |
| `/` | `src/app/page.tsx` | **Servidor** | Inicio: título, bienvenida, descripción y tarjeta de experiencia. Texto fijo, se entrega como HTML. |
| `/about` | `src/app/about/page.tsx` | **Servidor** | Propósito, forma de trabajo y equipo. No envía JavaScript propio. |
| `/explorador-cursos` | `app/…/page.tsx` → `paginas/ExploradorCursos.tsx` | Servidor → **Cliente** | Filtros, búsqueda y favoritos con estado; `useSearchParams` dentro de `<Suspense>`. |
| `/experiencias` | `app/…/page.tsx` → `paginas/CatalogoExperiencias.tsx` | Servidor → **Cliente** | Paginación sin recargar con TanStack Query (caché en el navegador). |
| `/clase-muestra` | `app/…/page.tsx` → `paginas/ClaseMuestra.jsx` | **Servidor** | Solo el monitor de estudio y los botones son cliente. |
| `/asesor-virtual` | `app/…/page.tsx` → `paginas/AsesorVirtual.jsx` | Servidor → **Cliente** | Formulario con validación en vivo. |
| 404 | `src/app/not-found.tsx` | **Servidor** | Responde HTTP 404 (antes, ruta `*` de React Router). |

La ruta `/about` existe porque hay una carpeta `app/about` con un `page.tsx`: en el App Router, la URL sale de las carpetas.

### Server frente a Client

**Se quedan en el servidor** (sin `"use client"`): el layout, las páginas Inicio, About y Clase muestra, `Pie`, `CabeceraPagina`, `BloqueLateral`, `ListaLateral`, `CursoMosaico`, `ReproductorMuestra` y `ExperienciaDestacada`. Muestran contenido sin interacción. Llegan como HTML listo y no aumentan el JavaScript que descarga el navegador.

**Necesitan el cliente** porque usan estado, eventos o APIs del navegador:

| Componente | Lo que exige cliente |
|---|---|
| `BotonFavorito` (Actividad 4) | `onClick`, estado favorito sí/no y `localStorage` |
| `Encabezado` | Estado del menú y del modal, tema del store Zustand (`localStorage`) y `usePathname()` para el enlace activo |
| `Proveedores` | Contexto de TanStack Query, `LazyMotion`, conexión WebSocket y `BroadcastChannel` |
| `EfectosDeRuta` | `useEffect` con `document`, `focus()` y `IntersectionObserver` |
| `Boton`, `Carrusel`, `CifraAnimada`, `CuentaRegresiva`, `Monitor`, `ModalAcceso`, notificaciones | Eventos, temporizadores, animaciones de Motion y `<dialog>` |

`BotonFavorito` está dentro de `ExperienciaDestacada`, que es un Server Component. Recibe solo dos strings y es la única «isla» de la tarjeta que se hidrata. Como layout y páginas no llevan `"use client"`, el resto sigue en el servidor. `Proveedores` es cliente, pero recibe las páginas como `children` ya dibujadas en el servidor.

**Hidratación.** El servidor no conoce `localStorage` ni la hora del navegador, así que el primer render del cliente debe coincidir con su HTML:

- Los favoritos se leen con `useSyncExternalStore`, que devuelve «sin favoritos» en el servidor.
- `CuentaRegresiva` muestra `--` hasta leer la hora en un efecto.
- El tema se aplica antes del primer cuadro con un script en el `<head>`, y el botón usa `useMontado`.

### Origen del dato (Actividad 5)

- **Fuente:** JSONPlaceholder (`/posts/3` y `/users/{userId}`), API pública sin token. La base se puede cambiar con `NEXT_PUBLIC_API_URL`.
- **Dónde se pide:** `ExperienciaDestacada` es un Server Component `async` que llama a `getExperienciaDestacada()` en `features/catalog/servidor.ts`. El navegador recibe el HTML con el dato y no hace la petición él mismo.
- **Caché:** `fetch(url, { next: { revalidate: 3600 } })` y `export const revalidate = 3600` en `page.tsx`. En Next.js 15 `fetch` ya **no** guarda en caché por defecto, así que se declara a propósito. Las publicaciones de la comunidad no cambian minuto a minuto: pedirlas en cada visita (`no-store`) sería un gasto inútil, y congelarlas (`force-cache`) dejaría contenido viejo. Con 1 hora (ISR), la portada es estática y se regenera en segundo plano. `next build` la marca como `○ / … Revalidate 1h`.
- **Error:** se comprueba `response.ok` y el formato del JSON. La función nunca lanza una excepción: si falla devuelve `{ ok: false }` y la tarjeta muestra «No pudimos cargar la experiencia destacada…» sin romper la página. Se probó con `NEXT_PUBLIC_API_URL=https://api-que-no-existe.invalid`. Si falla solo el autor, la experiencia se muestra igual. `<Suspense>` muestra un esqueleto del mismo alto mientras llega el dato. Para errores inesperados existe `app/error.tsx`.

### Metadata (Actividad 6)

`layout.tsx` exporta `metadata` con `title.template: "%s — Wayra Academy"`, descripción, Open Graph e ícono. Cada `page.tsx` exporta su `title` y `description`: Inicio usa `title.absolute` y About queda como «Acerca de Wayra — Wayra Academy».

Se usa la Metadata API y no etiquetas `<head>` a mano (ni `document.title` en un `useEffect`, como antes) por tres razones:

- Next.js la convierte en etiquetas **en el servidor**, así que buscadores y vistas previas ven el título sin ejecutar JavaScript.
- Combina sin duplicados la metadata del layout y la de cada página.
- Está tipada (`Metadata`).

## Qué cambió respecto a la aplicación React previa (Vite + React Router)

| Antes | Ahora |
|---|---|
| `index.html` + `main.jsx` + `App.jsx` con `<BrowserRouter>` y `<Routes>` | Carpetas de `src/app` con `page.tsx` |
| `componentes/Layout.jsx` con `<Outlet />` | `app/layout.tsx` con `{children}` + `app/template.tsx` |
| `<Link to>` / `<NavLink>` de React Router | `next/link` (`href`) y `usePathname()` + `aria-current` |
| `useSearchParams` de React Router | `useSearchParams`/`useRouter` de `next/navigation` |
| `document.title` en efectos | `export const metadata` |
| Todo se dibujaba en el navegador | Páginas en el servidor; solo se hidratan las islas interactivas |
| `import.meta.env.VITE_*` | `process.env.NEXT_PUBLIC_*` |
| `QueryClient` global en `main.jsx` | `QueryClient` en `useState` dentro de `Proveedores` (no se comparte entre visitantes del servidor) |
| TypeScript 7 + `tsc` | TypeScript 5.9, que Next.js necesita para comprobar tipos en `next build` |

## Pruebas de aceptación

Probadas con `npm run dev` en el navegador integrado y con `curl` contra cada URL. `npm run build`, `npm run typecheck` y `npm run lint` terminan sin errores. Solo queda un aviso de ESLint sobre `<img>` en `ExperienceCard`, que es tarea del laboratorio.

| Prueba | Criterio | Resultado |
|---|---|---|
| Ruta `/` | Carga Inicio | Pasa: HTTP 200, título «Wayra Academy — Cursos y talleres…» |
| Ruta `/about` | Carga About al entrar directo | Pasa: HTTP 200, título «Acerca de Wayra — Wayra Academy» |
| Navegación | Los enlaces llevan a ambas páginas | Pasa: «Inicio» y «Acerca» en el menú y en el pie; `aria-current="page"` en la actual |
| Layout | Header y footer permanecen y el contenido cambia | Pasa: tras navegar de `/` a `/about`, el `<header>` es **el mismo nodo del DOM**; el foco pasa al `<h1>` nuevo |
| Interacción | El componente cliente responde | Pasa: «Agregar a favoritos» cambia a «Quitar de favoritos», `aria-pressed="true"` y se guarda `["comunidad-3"]` |
| API | Dato visible y error contemplado | Pasa: muestra «Experiencia n.º 3 · Leanne Graham»; con una URL inválida aparece el mensaje de error y la página sigue funcionando |
| Metadata | Título de pestaña identificable | Pasa: cada ruta tiene su título; la 404 responde HTTP 404 «Página no encontrada» |
| Responsive | Usable en móvil y escritorio | Pasa: 375 px sin desplazamiento horizontal (menú hamburguesa) y 1366 px con el menú en una línea |

Otras comprobaciones: el tema oscuro persiste al recargar, sin errores de hidratación en la consola. `/explorador-cursos?curso=react` abre el temario del curso.

## Preguntas de reflexión

1. **¿Qué convención crea la ruta `/about`?** La convención de archivos del App Router: una carpeta `app/about` que contiene `page.tsx` con un `export default`. La carpeta da el segmento de la URL y `page.tsx` lo hace público.
2. **¿Por qué header y footer se implementan en el layout?** Se escriben una sola vez y Next.js no los vuelve a crear al navegar. Conservan su estado (menú, tema, modal, conexión WebSocket) y no se duplican en cada `page.tsx`.
3. **¿Qué representa `children`?** El contenido del segmento activo: la página de la ruta actual, envuelta por `template.tsx`. El layout decide dónde se inserta.
4. **¿Qué funcionalidades justifican `'use client'`?** Estado (`useState`, store Zustand), eventos (`onClick`, `onChange`), efectos y APIs del navegador (`localStorage`, `window`, `document`, `IntersectionObserver`, `WebSocket`) y hooks de navegación del cliente (`usePathname`, `useSearchParams`). Mostrar texto o datos no lo justifica.
5. **¿Qué ventajas y riesgos tiene obtener datos en el servidor?**
   - *Ventajas:* el HTML llega con el dato, lo que favorece SEO y la primera pintura. No se envía al navegador el código del `fetch`. Se pueden usar secretos sin exponerlos. La caché (`revalidate`) se comparte entre visitantes.
   - *Riesgos:* una API lenta retrasa la respuesta si no se usa `<Suspense>`. Un error no controlado rompe la página. Con caché se pueden mostrar datos de hasta una hora de antigüedad. Hay que vigilar qué se pasa del servidor al cliente: solo datos serializables y nada sensible.
6. **¿Qué cambió respecto a la aplicación React previa?** Ver la tabla «Qué cambió» más arriba. En resumen: las rutas salen de carpetas en vez de `<Routes>`, el layout usa `{children}` en vez de `<Outlet>`, las páginas se dibujan en el servidor y la metadata la declara cada página.

## Pendiente para la guía de laboratorio

La auditoría con Lighthouse, las métricas (LCP, INP/TBT, CLS) y React DevTools se reservan para la guía de laboratorio. Hay que medir con `npm run build && npm start`, no con `npm run dev`. Candidatos que la medición debe confirmar o descartar:

- Fuentes Geist cargadas con `<link>` a Google Fonts, frente a `next/font`.
- Bloques con `data-aparece` que empiezan ocultos.
- `<img>` sin `next/image` en `ExperienceCard`.
