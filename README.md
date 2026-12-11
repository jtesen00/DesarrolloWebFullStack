# Wayra Academy — Plataforma Web de Experiencias Interactivas

[![CI](https://github.com/jtesen00/DesarrolloWebFullStack/actions/workflows/ci.yml/badge.svg)](https://github.com/jtesen00/DesarrolloWebFullStack/actions/workflows/ci.yml)

Wayra Academy es una plataforma web peruana para descubrir, comparar y elegir cursos y talleres en línea de tecnología, diseño y negocios digitales. Está pensada para estudiantes, egresados y personas que quieren reconvertirse y **no saben por qué curso empezar ni cómo se enseña antes de inscribirse**. La plataforma les deja explorar el catálogo con filtros, ver el detalle y el temario de cada curso, guardar favoritos, probar una clase muestra y obtener una ruta personalizada con el asesor virtual.

Proyecto integrador de **Desarrollo Web Full Stack FrontEnd** y **Laboratorio de Experiencias Web Inmersivas** (ciclo 2026-2). Es la versión consolidada del producto que evolucionó durante el semestre: HTML/CSS/JS → React + Vite → TypeScript → WebSocket → TanStack Query + Zustand → **Next.js 15 (App Router)**.

| Enlace | URL |
|---|---|
| Aplicación publicada | https://wayra.tsdfact.com/ |
| Servidor WebSocket | `wss://wayra.tsdfact.com:9090` |
| Repositorio | https://github.com/jtesen00/DesarrolloWebFullStack |
| Workflow CI | https://github.com/jtesen00/DesarrolloWebFullStack/actions/workflows/ci.yml |
| Informe técnico final | [`docs/informe-final/`](docs/informe-final/) |

## Tecnologías

- **Next.js 15** (App Router, Server y Client Components, Metadata API, `next/font`, `next/image`) con **React 19** y **TypeScript** estricto.
- **TanStack Query 5**: catálogo remoto con caché, paginación y reintento.
- **Zustand 5**: estado global (tema persistido, notificaciones y estado de la conexión).
- **Motion**: microinteracciones que respetan «reducir movimiento».
- **WebSocket** (`ws`, Node.js): servidor propio de notificaciones en tiempo real, en `server/`.
- **Vitest** (pruebas unitarias), **ESLint** (`next/core-web-vitals`) y **GitHub Actions** (CI).

## Requisitos

- **Node.js 18.18 o superior** (recomendado: Node.js 22 LTS, el mismo que usa la CI) y npm.
- Git.

## Instalación y ejecución

```bash
git clone https://github.com/jtesen00/DesarrolloWebFullStack.git
cd DesarrolloWebFullStack
npm ci                 # instala exactamente las versiones de package-lock.json
cp .env.example .env.local   # opcional: solo para los avisos en tiempo real
npm run dev            # http://localhost:3000
```

Compilación de producción (la que se usa para medir rendimiento):

```bash
npm run build
npm start              # http://localhost:3000
```

Servidor de notificaciones en tiempo real (opcional, en otra terminal):

```bash
cd server
npm ci
npm start              # ws://localhost:3001
```

Sin el servidor WebSocket la aplicación funciona igual: la campana de avisos indica «Avisos en vivo no disponibles».

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo de Next.js en el puerto 3000 |
| `npm run build` | Compilación de producción (genera las páginas estáticas) |
| `npm start` | Sirve la compilación de producción |
| `npm run lint` | ESLint con las reglas de Next.js y Core Web Vitals |
| `npm run typecheck` | Comprobación de tipos con `tsc --noEmit` |
| `npm test` | Pruebas unitarias con Vitest (`src/**/*.test.ts`) |
| `npm run test:watch` | Vitest en modo observación |
| `npm run medir -- <escenario>` | Mide Inicio y About con Lighthouse (3 corridas, Mobile) sobre `npm start` |
| `cd server && npm test` | Pruebas de aceptación del servidor WebSocket |
| `cd server && node enviar-aviso.js [url]` | Envía un aviso de prueba a la sala «general» (por ejemplo `wss://wayra.tsdfact.com:9090`) |

## Variables de entorno

Plantilla con valores ficticios en [`.env.example`](.env.example). Se copian a `.env.local`, que **no se versiona** (ver `.gitignore`). Ninguna es secreta: el prefijo `NEXT_PUBLIC_` hace que se incluyan en el código del navegador, así que nunca deben contener claves ni tokens.

| Variable | Obligatoria | Uso | Ejemplo |
|---|---|---|---|
| `NEXT_PUBLIC_WS_URL` | No | Dirección del servidor WebSocket de avisos. En producción debe ser `wss://` | `ws://localhost:3001` |
| `NEXT_PUBLIC_API_URL` | No | Base de la API del catálogo y de la experiencia destacada | `https://jsonplaceholder.typicode.com` |

Se definen antes de `npm run build` (por ejemplo en `.env.production.local`), porque Next.js incrusta las variables `NEXT_PUBLIC_*` en el build. En producción: `NEXT_PUBLIC_WS_URL=wss://wayra.tsdfact.com:9090`.

## Guía de uso

1. **Inicio (`/`)**: propuesta de valor, cifras, experiencia destacada (dato de la API), mosaico de cursos, carrusel y próximas fechas de inicio con cuenta regresiva.
2. **Explorador de cursos (`/explorador-cursos`)**: busca por nombre (sin importar tildes), filtra por categoría, nivel y duración, y ordena por valoración, duración o nombre. «Limpiar filtros» vuelve al estado inicial. Cada tarjeta permite **agregar a favoritos** (se recuerda entre visitas) y abrir **Ver detalle**.
3. **Detalle de curso (`/explorador-cursos/[id]`)**: ficha con categoría, nivel, duración y valoración, temario completo, favorito y cursos de la misma categoría. Funciona con acceso directo y al recargar; un id inexistente muestra la página 404.
4. **Catálogo de experiencias (`/experiencias`)**: datos de una API remota con estados de carga, error con reintento, vacío y paginación.
5. **Clase muestra (`/clase-muestra`)**: video de ejemplo y monitor del tiempo de estudio.
6. **Asesor virtual (`/asesor-virtual`)**: test de seis preguntas con validación; al completarlo propone un curso y un ritmo de estudio.
7. **Avisos en tiempo real**: la campana del encabezado recibe notificaciones del servidor WebSocket (si está configurado).
8. **Tema claro/oscuro**: botón del encabezado; la preferencia se guarda.

## Rutas

| URL | Archivo | Tipo |
|---|---|---|
| `/` | `src/app/page.tsx` | Server Component |
| `/about` | `src/app/about/page.tsx` | Server Component |
| `/explorador-cursos` | `src/app/explorador-cursos/page.tsx` → `src/paginas/ExploradorCursos.tsx` | Client Component |
| `/explorador-cursos/[id]` | `src/app/explorador-cursos/[id]/page.tsx` | Server Component, estática por curso (`generateStaticParams`) |
| `/experiencias` | `src/app/experiencias/page.tsx` → `src/paginas/CatalogoExperiencias.tsx` | Client Component |
| `/clase-muestra` | `src/app/clase-muestra/page.tsx` → `src/paginas/ClaseMuestra.tsx` | Server + isla cliente |
| `/asesor-virtual` | `src/app/asesor-virtual/page.tsx` → `src/paginas/AsesorVirtual.tsx` | Client Component |
| cualquier otra | `src/app/not-found.tsx` | 404 |

## Estructura

```
.github/workflows/ci.yml   # CI: lint, tipos, pruebas y build en cada push y PR
server/                    # Servidor WebSocket (Node.js + ws) y sus pruebas
scripts/lighthouse.mjs     # Medición reproducible con Lighthouse
docs/                      # Documentación por semana, auditorías e informe final
src/
├── app/                   # Rutas (App Router), layout, 404, error y estilos globales
├── componentes/           # Componentes reutilizables (Server o Client según necesidad)
├── features/
│   ├── asesor/            # Lógica pura del asesor (validación y ruta) + pruebas
│   ├── catalog/           # Catálogo remoto: API, useQuery y servidor
│   └── cursos/            # Filtros y orden del explorador + pruebas
├── datos/cursos.ts        # Catálogo local de 16 cursos + pruebas de integridad
├── hooks/                 # useFavoritos, useExperienceSocket, useCargaSimulada…
├── store/appStore.ts      # Estado global con Zustand + pruebas
├── servicios/             # Adaptador y socket de notificaciones + pruebas
├── paginas/               # Contenido de las páginas interactivas
└── types/                 # Contratos de datos (Experience, AppNotification)
```

## Calidad y CI/CD

El workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) se ejecuta en cada push, en cada pull request a `main` y a mano (`workflow_dispatch`). Tiene dos jobs con Node.js 22 y permisos de solo lectura:

1. **Frontend**: `npm ci` → `npm run lint` → `npm run typecheck` → `npm test` → `npm run build`.
2. **Servidor WebSocket**: `npm ci` → `npm test` (12 pruebas de aceptación).

El despliegue no lo hace la CI: el build de `main` se publica en el servidor propio (Apache con HTTPS) en https://wayra.tsdfact.com/, y el servidor WebSocket corre como proceso Node.js aparte en el puerto 9090.

## Rendimiento

Auditoría con Lighthouse 13.7 (Mobile, build de producción, 3 corridas por página) y dos mejoras medidas: fuentes con `next/font` y animación de entrada sin `opacity: 0`. LCP de Inicio: **2879 ms → 757 ms**; Performance **95 → 100**; CLS 0. Detalle en [`docs/LABORATORIO-SEMANA-12.md`](docs/LABORATORIO-SEMANA-12.md) e informes en `docs/lighthouse-semana-12/`.

## Seguridad

- No se versionan secretos: `.env` y `.env.*` están en `.gitignore`; solo se sube `.env.example` con valores ficticios.
- Las variables `NEXT_PUBLIC_*` son públicas por diseño y solo contienen direcciones.
- Los datos que llegan del WebSocket y de `localStorage` se validan antes de usarlos.
- El workflow usa `permissions: contents: read`.
- Los cursos, instructores y fechas son datos de muestra; no hay datos personales reales.

## Documentación por etapa

[Semana 2](docs/SEMANA-2-RESPONSIVE.md) · [Semana 3](docs/SEMANA-3-INTERACCION.md) · [Semana 4](docs/SEMANA-4-INTEGRACION.md) · [Semana 9 TypeScript](docs/SEMANA-9-TYPESCRIPT.md) · [Motion](docs/LABORATORIO-MOTION.md) · [Semana 10 WebSocket](docs/SEMANA-10-WEBSOCKET.md) · [Semana 11 TanStack Query y Zustand](docs/SEMANA-11-TANSTACK-ZUSTAND.md) · [Semana 12 Next.js](docs/SEMANA-12-NEXTJS.md) · [Laboratorio semana 12](docs/LABORATORIO-SEMANA-12.md) · [Sistema de diseño](docs/SISTEMA-DE-DISENO.md)
