import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
import Proveedores from "../componentes/Proveedores";
import Encabezado from "../componentes/Encabezado";
import Pie from "../componentes/Pie";
import NotificationToast from "../componentes/NotificationToast";

/* Metadata compartida (Metadata API). Next.js la convierte en etiquetas del
   <head> en el servidor: el título y la descripción llegan en el HTML, sin
   esperar a JavaScript, y cada página puede completar o reemplazar campos.
   «template» arma el título de las páginas internas: «About — Wayra Academy». */
export const metadata: Metadata = {
  title: {
    default: "Wayra Academy — Cursos y talleres en línea con instructores peruanos",
    template: "%s — Wayra Academy",
  },
  description:
    "Plataforma peruana de cursos y talleres en vivo. Explora el catálogo, mira una clase muestra gratis y recibe una ruta de aprendizaje recomendada.",
  icons: { icon: { url: "/img/logo-wayra.svg", type: "image/svg+xml" } },
  openGraph: {
    type: "website",
    locale: "es_PE",
    siteName: "Wayra Academy",
    title: "Wayra Academy — Cursos y talleres en línea con instructores peruanos",
    description: "Cursos y talleres en vivo de desarrollo web, datos, diseño y negocios. Prueba una clase gratis.",
  },
  twitter: { card: "summary" },
};

export const viewport: Viewport = {
  themeColor: "#0A1226",
};

/* Fuentes con next/font (laboratorio semana 12, mejora de rendimiento).
   Antes se cargaban con <link> a fonts.googleapis.com: una hoja CSS de otro
   dominio que bloqueaba el renderizado (~786 ms en Lighthouse Mobile) y
   retrasaba el LCP, que en Inicio es el <h1> del hero (texto). Ahora Next.js
   descarga las fuentes al compilar, las sirve desde el mismo dominio con
   <link rel="preload"> y genera una fuente de respaldo ajustada (size-adjust)
   para que el cambio de fuente no desplace el texto (CLS).
   Cada una expone una variable CSS que usa globals.css (--fuente-texto…). */
const geist = Geist({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--fuente-geist",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: "500",
  display: "swap",
  variable: "--fuente-geist-mono",
});

/* Aplica el tema oscuro antes del primer cuadro para evitar parpadeos. Lee la
   preferencia que guarda el store Zustand (experiencias-app-store); «wayra-tema»
   es la clave anterior a la semana 11 y solo se usa si no hay otra. Tiene que
   ir en línea en el <head>: un Client Component llegaría tarde. */
const SCRIPT_TEMA = `try {
  var guardado = JSON.parse(localStorage.getItem("experiencias-app-store") || "null");
  var tema = guardado && guardado.state && guardado.state.theme;
  if (tema !== "light" && tema !== "dark") {
    var anterior = localStorage.getItem("wayra-tema");
    tema = anterior === "oscuro" ? "dark" : anterior === "claro" ? "light" : null;
  }
  var prefiereOscuro = window.matchMedia("(prefers-color-scheme: dark)").matches;
  if (tema === "dark" || (tema === null && prefiereOscuro)) {
    document.documentElement.classList.add("tema-oscuro");
  }
} catch (e) {}`;

/* Layout raíz (Server Component). Es la estructura que comparten todas las
   rutas y que NO se vuelve a crear al navegar: encabezado, pie y aviso de
   notificaciones se quedan montados y solo cambia {children}, la página
   activa (envuelta por app/template.tsx). Reemplaza a index.html, main.jsx,
   App.jsx y componentes/Layout.jsx de la versión con Vite y React Router. */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // suppressHydrationWarning: el script de arriba añade la clase del tema a
    // <html> antes de que React hidrate; es una diferencia buscada.
    <html lang="es-PE" className={`${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
      </head>
      <body>
        <Proveedores>
          <a className="salto-contenido" href="#contenido">Saltar al contenido principal</a>
          <Encabezado />
          {children}
          <Pie />
          <NotificationToast />
        </Proveedores>
        <noscript>Algunas herramientas de Wayra Academy (filtros, asesor y catálogo) necesitan JavaScript.</noscript>
      </body>
    </html>
  );
}
