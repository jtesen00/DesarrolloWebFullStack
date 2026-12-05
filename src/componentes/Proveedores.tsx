"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { LazyMotion } from "motion/react";
import type { FeatureBundle } from "motion/react";
import { LiveNotificationFeed } from "./LiveNotificationFeed";
import { useSincronizacionTema } from "../servicios/sincronizacionTema";

/* Las funciones de Motion llegan en un archivo aparte. Si esa carga falla, la
   clase hace visibles las tarjetas: sin ella se quedarían ocultas esperando una
   animación que nunca empieza. */
function cargarAnimaciones(): Promise<FeatureBundle> {
  return import("../animaciones/caracteristicas")
    .then((modulo) => modulo.default)
    .catch(() => {
      document.documentElement.classList.add("sin-animaciones");
      return {} as FeatureBundle;
    });
}

/* Todo lo que la aplicación necesita UNA sola vez en el navegador y que antes
   vivía en main.jsx y App.jsx (semana 11):
   · QueryClient de TanStack Query (staleTime 60 s, gcTime 5 min, retry 1).
     Se crea con useState y no a nivel de módulo: en Next.js este archivo
     también se ejecuta en el servidor, y un cliente global compartiría la
     caché entre visitantes distintos.
   · LazyMotion: carga solo las animaciones que se usan, fuera del archivo
     principal. «strict» avisa si alguien usa «motion» en lugar de «m».
   · LiveNotificationFeed: una sola conexión WebSocket para todo el sitio.
   · useSincronizacionTema: el canal entre pestañas.

   Es un Client Component (estado, contexto y efectos), pero app/layout.tsx,
   que lo usa, sigue siendo Server Component: lo que recibe como children
   (las páginas) se dibuja en el servidor y llega ya hecho. */
export default function Proveedores({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: 60_000, gcTime: 5 * 60_000, retry: 1 } },
      })
  );
  useSincronizacionTema();

  return (
    <QueryClientProvider client={queryClient}>
      <LiveNotificationFeed />
      <LazyMotion features={cargarAnimaciones} strict>
        {children}
      </LazyMotion>
      {process.env.NODE_ENV === "development" && (
        <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
      )}
    </QueryClientProvider>
  );
}
