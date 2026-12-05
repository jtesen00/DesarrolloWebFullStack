import type { Metadata } from "next";
import AsesorVirtual from "../../paginas/AsesorVirtual";

export const metadata: Metadata = {
  title: "Asesor virtual de ruta de aprendizaje",
  description: "Responde seis preguntas y recibe el curso o la ruta de aprendizaje que te conviene.",
};

/* El asesor es un formulario con validación en vivo: Client Component. */
export default function Pagina() {
  return <AsesorVirtual />;
}
