import type { Metadata } from "next";
import ClaseMuestra from "../../paginas/ClaseMuestra";

export const metadata: Metadata = {
  title: "Clases muestra en video",
  description: "Una lección real y completa de un curso de Wayra, gratis y sin registro.",
};

/* ClaseMuestra es un Server Component: solo el monitor de tiempo de estudio
   y los botones se hidratan en el navegador. */
export default function Pagina() {
  return <ClaseMuestra />;
}
