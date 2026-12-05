"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useAparicion } from "../hooks/useAparicion";

const MOVIMIENTO_REDUCIDO = "(prefers-reduced-motion: reduce)";

/* Ruta de la página anterior. En la primera carga es null: entonces no se roba
   el foco. Compararla (en vez de un simple «ya cargó») evita que la doble
   ejecución de efectos de StrictMode en desarrollo parezca una navegación. */
let rutaAnterior: string | null = null;

/* Lo que antes hacía el efecto de Layout.jsx en cada cambio de ruta. Se monta
   desde app/template.tsx, que Next.js vuelve a crear en cada navegación, así
   que el efecto corre una vez por página nueva, cuando su contenido ya está
   en el DOM. No dibuja nada.

   1) Foco al <h1> de la página nueva: quien navega con teclado o lector de
      pantalla se quedaría en el enlace que pulsó y tendría que recorrer el
      encabezado otra vez. (Se enfoca el <h1> y no <main> porque algunas
      páginas usan display: contents en <main>, que no admite foco.)
   2) Ancla (/#agenda): baja hasta la sección y le da el foco. Sin ancla,
      arriba de todo y sin animar.
   3) useAparicion: prepara el fundido de los bloques con data-aparece. */
export default function EfectosDeRuta() {
  const pathname = usePathname();
  useAparicion();

  useEffect(() => {
    const cambioDePagina = rutaAnterior !== null && rutaAnterior !== pathname;
    rutaAnterior = pathname;
    if (!cambioDePagina) return;
    const reducido = window.matchMedia(MOVIMIENTO_REDUCIDO).matches;

    const titulo = document.querySelector<HTMLElement>("#contenido h1") ?? document.getElementById("contenido");
    if (titulo) {
      titulo.setAttribute("tabindex", "-1");
      titulo.focus({ preventScroll: true });
    }

    const hash = window.location.hash;
    const destino = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
    if (destino) {
      destino.scrollIntoView({ behavior: reducido ? "auto" : "smooth", block: "start" });
      if (!destino.hasAttribute("tabindex")) destino.setAttribute("tabindex", "-1");
      destino.focus({ preventScroll: true });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [pathname]);

  return null;
}
