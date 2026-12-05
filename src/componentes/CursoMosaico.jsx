import Link from "next/link";
import { CATEGORIAS, NIVELES } from "../datos/cursos";
import Chakana from "./Chakana";

/* Tarjeta del mosaico de la portada. Todo el rectángulo es clicable gracias a
   un ::after del enlace del título, sin anidar controles interactivos. */
export default function CursoMosaico({ curso, tono }) {
  return (
    <li className={`curso-mosaico curso-mosaico--${tono}`}>
      <div className="curso-mosaico__arriba">
        <span className="curso-mosaico__categoria">{CATEGORIAS[curso.categoria]}</span>
        <Chakana className="curso-mosaico__chakana" />
      </div>
      <div>
        <h3 className="curso-mosaico__titulo">
          <Link href={`/explorador-cursos?curso=${curso.id}`}>{curso.titulo}</Link>
        </h3>
        <p className="curso-mosaico__datos">{NIVELES[curso.nivel]} · {curso.horas} h</p>
      </div>
    </li>
  );
}
