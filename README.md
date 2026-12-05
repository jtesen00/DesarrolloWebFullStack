# Wayra Academy — Plataforma de Cursos y Talleres en Línea

Wayra Academy es una plataforma educativa web peruana para el aprendizaje interactivo de tecnología, diseño y negocios con instructores locales verificados. Desde la **semana 12** la aplicación corre sobre **Next.js 15 (App Router) + React 19 + TypeScript**: las rutas salen de carpetas en `src/app`, el encabezado y el pie viven en un layout compartido, las páginas son Server Components y solo las piezas interactivas son Client Components ([ficha de arquitectura](docs/SEMANA-12-NEXTJS.md)). Antes fue una SPA con React 19, Vite 8 y React Router 7 con el **rediseño v3 («Tech»)**: interfaz rectangular, tipografía Geist, tema claro/oscuro y animaciones que respetan «reducir movimiento». En la semana 9 se migró a **TypeScript** ([detalle](docs/SEMANA-9-TYPESCRIPT.md)) y la tarjeta de cursos se anima con **Motion** ([detalle](docs/LABORATORIO-MOTION.md)). En la semana 10 recibe **notificaciones en tiempo real** desde un servidor WebSocket propio con Node.js y `ws` ([detalle](docs/SEMANA-10-WEBSOCKET.md)). En la semana 11 el catálogo de experiencias se carga desde una API con **TanStack Query** y el estado global pasa a **Zustand** ([detalle](docs/SEMANA-11-TANSTACK-ZUSTAND.md)).

## Requisitos y ejecución

Probado con **Node.js v24.14.0** y **npm 11.21.3** (Next.js 15 necesita Node.js 18.18 o superior).

1. **Instalar dependencias**:
   ```bash
   npm install
   ```
2. **Iniciar el servidor de desarrollo** y abrir <http://localhost:3000>:
   ```bash
   npm run dev
   ```
3. **Comprobar tipos y estilo de código**:
   ```bash
   npm run typecheck
   npm run lint
   ```
4. **Compilar para producción** (también comprueba tipos y lint) y **servir esa compilación**:
   ```bash
   npm run build
   npm start      # http://localhost:3000 — usar este modo para medir rendimiento
   ```
5. **Servidor de notificaciones en tiempo real** (opcional, en otra terminal; ver [semana 10](docs/SEMANA-10-WEBSOCKET.md)):
   ```bash
   cd server
   npm install
   npm start      # ws://localhost:3001
   npm test       # pruebas de aceptación del servidor
   ```
   El frontend lee la dirección de `NEXT_PUBLIC_WS_URL` en `.env.local` (plantilla: `.env.example`). Sin ella, el sitio funciona igual y la campana indica «Avisos en vivo no disponibles».

## Rutas

| URL | Archivo | Tipo | Contenido |
|---|---|---|---|
| `/` | `src/app/page.tsx` | Server | Inicio: hero, cifras, bienvenida con experiencia destacada (dato de la API), mosaico, carrusel, agenda y CTA |
| `/about` | `src/app/about/page.tsx` | Server | Acerca: propósito, forma de trabajo, equipo y datos de la plataforma |
| `/explorador-cursos` | `src/app/explorador-cursos/page.tsx` → `paginas/ExploradorCursos.tsx` | Client | Filtros en vivo, búsqueda sin tildes, favoritos y `?curso=id` |
| `/experiencias` | `src/app/experiencias/page.tsx` → `paginas/CatalogoExperiencias.tsx` | Client | Catálogo paginado con TanStack Query |
| `/clase-muestra` | `src/app/clase-muestra/page.tsx` → `paginas/ClaseMuestra.jsx` | Server | Video, contenido y monitor de estudio (cliente) |
| `/asesor-virtual` | `src/app/asesor-virtual/page.tsx` → `paginas/AsesorVirtual.jsx` | Client | Test con validación y ruta recomendada |
| cualquier otra | `src/app/not-found.tsx` | Server | Página 404 (responde con HTTP 404) |

## Estructura de carpetas

```
next.config.ts                  # Configuración de Next.js (reactStrictMode)
eslint.config.mjs               # ESLint con next/core-web-vitals y next/typescript
tsconfig.json                   # TypeScript estricto + plugin de Next.js
public/                         # Archivos estáticos: /img, /media, robots.txt
src/
├── app/                        # App Router: cada carpeta con page.tsx es una ruta
│   ├── layout.tsx              # Layout raíz: <html>, <body>, metadata, script de tema, encabezado, pie
│   ├── template.tsx            # Se recrea en cada navegación: animación de entrada y EfectosDeRuta
│   ├── page.tsx                # Inicio (/)
│   ├── about/page.tsx          # About (/about)
│   ├── explorador-cursos/page.tsx, experiencias/page.tsx, clase-muestra/page.tsx, asesor-virtual/page.tsx
│   ├── not-found.tsx           # 404
│   ├── error.tsx               # Límite de error de las rutas (reintentar sin recargar)
│   └── globals.css             # Sistema de diseño v3: tokens claro/oscuro, componentes y animaciones
├── animaciones/
│   ├── caracteristicas.ts      # Funciones de Motion, cargadas en un archivo aparte
│   └── tarjeta.ts              # Variants y gestos compartidos, con sus tipos
├── componentes/                # Componentes reutilizables («use client» solo donde hace falta)
│   ├── Proveedores.tsx         # Cliente: QueryClient, LazyMotion, WebSocket y sincronización del tema
│   ├── EfectosDeRuta.tsx       # Cliente: foco al <h1>, anclas y aparición al cambiar de página
│   ├── Encabezado.jsx          # Cliente: navegación, enlace activo (usePathname), tema, menú móvil y modal
│   ├── Pie.jsx                 # Servidor: pie institucional
│   ├── ExperienciaDestacada.tsx # Servidor (async): tarjeta con el dato de la API y su error
│   ├── BotonFavorito.tsx       # Cliente: botón Favorito (estado, onClick y localStorage)
│   ├── BloqueLateral.tsx, ListaLateral.tsx, CabeceraPagina.tsx, Chakana.tsx, ReproductorMuestra.jsx, CursoMosaico.jsx
│   ├── Boton.tsx               # Cliente: botón reutilizable (<Link> de Next.js, <a> o <button>)
│   ├── BotonTema.jsx, Carrusel.jsx, CifraAnimada.jsx, CuentaRegresiva.jsx, Monitor.jsx, ModalAcceso.jsx
│   ├── ExperienceCard.tsx      # Tarjeta tipada y animada del explorador
│   ├── CentroNotificaciones.tsx, NotificationPanel.tsx, NotificationToast.tsx, LiveNotificationFeed.tsx
│   └── Saludo.jsx              # Saludo según la hora, con props
├── datos/cursos.ts             # 16 cursos, categorías, niveles y fechas de inicio
├── features/catalog/
│   ├── api.ts                  # Catálogo desde el navegador (TanStack Query, paginado)
│   ├── servidor.ts             # Experiencia destacada desde el servidor (fetch con revalidate 3600)
│   ├── useExperiences.ts       # useQuery con queryKey ['experiences', page]
│   └── TarjetaExperiencia.tsx  # Tarjeta de una experiencia remota
├── hooks/
│   ├── useMontado.ts           # false en servidor/hidratación, true en el navegador
│   ├── useFavoritos.ts         # Favoritos en localStorage con useSyncExternalStore (sin errores de hidratación)
│   ├── useAparicion.js, useCargaSimulada.ts, useExperienceSocket.ts
├── store/appStore.ts           # Store Zustand: tema (persistido), notificaciones y conexión
├── servicios/                  # adaptadorNotificaciones, sincronizacionTema, socketExperiencias
├── types/                      # experience.ts, notification.ts
└── paginas/                    # Contenido de las páginas interactivas que usan las rutas de app/
    ├── AsesorVirtual.jsx, CatalogoExperiencias.tsx, ClaseMuestra.jsx, ExploradorCursos.tsx
```

## Cumplimiento de requerimientos

| Requerimiento | Archivo(s) de implementación | Descripción |
| :--- | :--- | :--- |
| **Componente funcional reutilizable** | `src/componentes/Boton.tsx`, `BloqueLateral.jsx`, `CursoMosaico.jsx`, `ExperienceCard.tsx`, `ListaLateral.jsx` | Bloques modulares que reciben propiedades para desacoplar presentación y lógica. |
| **Saludo con props** | `src/componentes/Saludo.jsx` | Componente que recibe `nombre` y `mensaje` vía props, calculando el saludo según la hora. |
| **Componente interactivo con `useState`** | `src/componentes/Carrusel.jsx`, `src/paginas/ExploradorCursos.tsx`, `src/paginas/AsesorVirtual.jsx` | Control de estado para diapositivas, filtros en vivo, respuestas de formulario y validación. |
| **Evento `onClick`** | `src/componentes/Boton.tsx`, `BotonTema.jsx`, `Carrusel.jsx`, `ModalAcceso.jsx` | Controladores de eventos para navegación, cambio de tema, cambio de diapositivas y cierre. |
| **Composición** | `src/app/layout.tsx`, `src/app/template.tsx`, `src/app/page.tsx` | Layout con `{children}` (antes `<Outlet />`) y jerarquía de componentes para estructurar vistas completas. |
| **`useEffect` + `setTimeout`** | `src/hooks/useCargaSimulada.ts` (utilizado en `src/paginas/ExploradorCursos.tsx`) | Simulación de retraso de red al consultar el catálogo de cursos antes de mostrarlos. |
| **`setInterval`** | `src/componentes/CuentaRegresiva.jsx` | Actualización periódica cada segundo del contador hacia la próxima fecha de inicio. |
| **Limpieza `clearTimeout` / `clearInterval`** | `src/hooks/useCargaSimulada.ts`, `src/componentes/CuentaRegresiva.jsx` | Funciones de saneamiento retornadas en `useEffect` para prevenir fugas de memoria. |
| **Presentación coherente** | `src/app/globals.css` | Sistema de diseño v3 con tokens CSS (colores, tipografía, espacio) y tema oscuro por redefinición de tokens. |
| **`setInterval` / `clearInterval` con controles** | `src/componentes/Monitor.jsx` (en `src/paginas/ClaseMuestra.jsx`) | Monitor «Tu tiempo de estudio» con botones Activar, Detener y Reiniciar; el efecto depende de `[activo]` y limpia el intervalo. |
| **`useRef` en la búsqueda** | `src/paginas/ExploradorCursos.tsx` | El botón «Limpiar filtros» usa una referencia a `input#busqueda-curso` para devolver el foco. |
| **Búsqueda sin tildes** | `src/paginas/ExploradorCursos.tsx` | La función `normalizar` ignora tildes y mayúsculas al comparar el texto buscado. |

## Rediseño v3: accesibilidad, foco y animaciones

- **Navegación entre páginas** (`EfectosDeRuta.tsx`, antes `Layout.jsx`): al cambiar de ruta se vuelve arriba sin animar y el foco pasa al `<h1>` de la página nueva, de modo que teclado y lector de pantalla no se quedan en un enlace que ya no existe. En la primera carga no se roba el foco. Las anclas (`/#agenda`) bajan suavemente y enfocan su destino.
- **Animaciones**: entrada de página, aparición al desplazarse (`useAparicion`), cifras que cuentan (`CifraAnimada`), maqueta del reproductor que «escribe» su código, tarjetas escalonadas, temario con transición de altura (`::details-content`), menú móvil, enlace activo y cambio de tema con View Transitions. Son mejora progresiva: con «reducir movimiento», sin `IntersectionObserver` o sin soporte, el contenido se ve completo y sin movimiento.
- **Resultados de auditoría** (Playwright + axe-core, WCAG 2.2 AA y buenas prácticas): 0 violaciones en 5 rutas × tema claro/oscuro × escritorio/móvil.
- **Datos de muestra**: los cursos, instructores y fechas de inicio son de ejemplo. Las fechas se editan en `INICIOS` de `src/datos/cursos.ts`.

## Laboratorio: efectos, temporizadores y referencias

### Cambios realizados

- **Monitor de estudio** (`src/componentes/Monitor.jsx`): usa `useState`, `useEffect`, `setInterval` y `clearInterval`, con controles Activar, Detener y Reiniciar. El efecto depende de `[activo]` y limpia el intervalo, por lo que nunca existen dos intervalos a la vez y el contador no se acelera. Se actualiza con la forma funcional `setSegundos(p => p + 1)`.
- **Búsqueda sin tildes** (`src/paginas/ExploradorCursos.tsx`): la función `normalizar` permite que «diseno» encuentre «Diseño».
- **Botón «Limpiar filtros»** (antes «Limpiar búsqueda»): usa `useRef` sobre `input#busqueda-curso` para devolver el foco al campo.
- **Hook personalizado**: en este laboratorio no se creó uno nuevo. Se conservan `useCargaSimulada`, que aísla la simulación de red y es reutilizable por cualquier página que reciba datos (pasar a una API real solo modifica el hook), y `useTema`. Un hook para el monitor no aportaría una reutilización clara.

### Pruebas realizadas

| Prueba | Valor medido | Resultado |
| :--- | :--- | :--- |
| Activar y esperar 5 s reales | 0 → 5 s en 5,02 s (~1 por segundo) | Pasa |
| Detener/Activar 3 veces seguidas y esperar 5 s (con `StrictMode`) | 5 → 10 (+5 en 5 s): no se acelera | Pasa |
| Detener y esperar 3 s | 10 → 10, «Monitor detenido» | Pasa |
| Reiniciar | `00:00`, «Monitor detenido · 0 s registrados» | Pasa |
| Buscar «diseno» | 1 curso: «Diseño UX/UI para producto digital» | Pasa |
| Limpiar búsqueda | Campo vacío y foco en `#busqueda-curso` | Pasa |

Las capturas están en `docs/evidencias-laboratorio/` (`01-monitor-activo.png` … `05-busqueda-limpia-foco.png`) junto con `resultados.json`.

### Limitaciones

- La carga simulada no es una API real.
- El monitor no persiste al recargar ni al cambiar de página.
- `setInterval` puede retrasarse en pestañas en segundo plano.
- La búsqueda solo mira el título del curso.

### Entrega

- **Repositorio**: https://github.com/jtesen00/DesarrolloWebFullStack
- **Rama de laboratorio**: `react`
- **Commit base de Desarrollo Web**: `93dd62e` (Migrar el sitio a React con Vite)
- **Video explicativo**: _(pendiente de enlazar)_
