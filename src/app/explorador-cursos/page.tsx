import { Suspense } from "react";
import type { Metadata } from "next";
import ExploradorCursos from "../../paginas/ExploradorCursos";

export const metadata: Metadata = {
  title: "Explorador interactivo de cursos",
  description: "Filtra los cursos de Wayra por categoría, nivel y duración, busca por nombre y revisa cada temario.",
};

/* La ruta es un Server Component que solo declara la metadata; el explorador
   (filtros, búsqueda, favoritos) es un Client Component. Va dentro de
   <Suspense> porque lee ?curso= con useSearchParams, que solo existe en el
   navegador: así el resto de la página se puede generar de forma estática. */
export default function Pagina() {
  return (
    <Suspense>
      <ExploradorCursos />
    </Suspense>
  );
}
