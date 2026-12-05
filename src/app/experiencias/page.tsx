import type { Metadata } from "next";
import CatalogoExperiencias from "../../paginas/CatalogoExperiencias";

export const metadata: Metadata = {
  title: "Catálogo de experiencias",
  description: "Ideas, proyectos y aprendizajes que comparte la comunidad de Wayra Academy.",
};

/* El catálogo pagina en el navegador con TanStack Query (semana 11): cada
   clic en «Siguiente» pide otra página sin recargar y la caché evita repetir
   peticiones. Por eso sigue siendo un Client Component. */
export default function Pagina() {
  return <CatalogoExperiencias />;
}
