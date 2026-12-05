import type { Metadata } from "next";
import Boton from "../componentes/Boton";

export const metadata: Metadata = { title: "Página no encontrada" };

/* not-found.tsx: Next.js lo muestra para cualquier ruta que no existe y
   responde con código HTTP 404 (antes era la ruta «*» de React Router).
   En vez de redirigir en silencio al inicio, se explica qué pasó y se
   ofrecen caminos para seguir. */
export default function NoEncontrada() {
  return (
    <main id="contenido" className="contenedor no-encontrada">
      <p className="no-encontrada__codigo">Error 404</p>
      <h1 className="no-encontrada__titulo">Esta página no existe.</h1>
      <p className="no-encontrada__texto">
        Puede que el enlace esté incompleto o que la página se haya movido. Vuelve al inicio o
        explora el catálogo de cursos.
      </p>
      <div className="hero__acciones">
        <Boton to="/" flecha grande>Ir al inicio</Boton>
        <Boton to="/explorador-cursos" variante="secundario" grande>Ver los cursos</Boton>
      </div>
    </main>
  );
}
