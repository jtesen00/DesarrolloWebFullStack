"use client";

import { useEffect } from "react";

/* Límite de error de las rutas (error.tsx). Si una página falla al dibujarse,
   se muestra esto en lugar de la página, pero el encabezado y el pie del
   layout siguen en pantalla. Tiene que ser Client Component porque recibe
   la función reset() para reintentar sin recargar. */
export default function ErrorDeRuta({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Error de la página:", error);
  }, [error]);

  return (
    <main id="contenido" className="contenedor no-encontrada">
      <p className="no-encontrada__codigo">Algo salió mal</p>
      <h1 className="no-encontrada__titulo">No pudimos mostrar esta página.</h1>
      <p className="no-encontrada__texto">Puede ser un problema momentáneo. Inténtalo de nuevo.</p>
      <div className="hero__acciones">
        <button type="button" className="boton boton--primario boton--grande" onClick={() => reset()}>
          Reintentar
        </button>
      </div>
    </main>
  );
}
