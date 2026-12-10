import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import Boton from "../../../componentes/Boton";
import BotonFavorito from "../../../componentes/BotonFavorito";
import CabeceraPagina from "../../../componentes/CabeceraPagina";
import Chakana from "../../../componentes/Chakana";
import { CATEGORIAS, CURSOS, NIVELES, buscarCurso, cursosRelacionados } from "../../../datos/cursos";

/* Ruta de detalle de un curso (RF-04): /explorador-cursos/[id].
   Es un Server Component: el contenido llega ya dibujado y la única parte que
   se hidrata es BotonFavorito. generateStaticParams genera una página estática
   por curso en el build, así el acceso directo y la recarga funcionan sin
   depender de la navegación previa (RF-01). Un id que no existe responde 404. */

interface PropsPagina {
  params: Promise<{ id: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return CURSOS.map((curso) => ({ id: curso.id }));
}

export async function generateMetadata({ params }: PropsPagina): Promise<Metadata> {
  const curso = buscarCurso((await params).id);
  if (!curso) return { title: "Curso no encontrado" };
  return { title: curso.titulo, description: curso.texto };
}

export default async function PaginaDetalleCurso({ params }: PropsPagina) {
  const curso = buscarCurso((await params).id);
  if (!curso) notFound();

  const relacionados = cursosRelacionados(curso);

  return (
    <main id="contenido" className="contenedor">
      <CabeceraPagina titulo={curso.titulo} miga={`Explorador de cursos / ${curso.titulo}`}>
        {curso.texto}
      </CabeceraPagina>

      <div className="detalle-curso">
        <div className="detalle-curso__portada">
          {curso.imagenUrl ? (
            <Image src={curso.imagenUrl} alt="" width={960} height={540} priority sizes="(min-width: 62em) 50vw, 100vw" />
          ) : (
            <Chakana />
          )}
        </div>

        <section className="detalle-curso__ficha" aria-labelledby="titulo-ficha">
          <h2 id="titulo-ficha" className="visualmente-oculto">Ficha del curso</h2>
          <dl className="detalle-curso__datos">
            <div>
              <dt>Categoría</dt>
              <dd>{CATEGORIAS[curso.categoria]}</dd>
            </div>
            <div>
              <dt>Nivel</dt>
              <dd>{NIVELES[curso.nivel]}</dd>
            </div>
            <div>
              <dt>Duración</dt>
              <dd>{curso.horas} horas</dd>
            </div>
            <div>
              <dt>Valoración</dt>
              <dd>{curso.valoracion.toFixed(1)} de 5</dd>
            </div>
          </dl>
          <div className="curso__acciones">
            <BotonFavorito id={curso.id} titulo={curso.titulo} />
            <Boton to="/asesor-virtual" variante="secundario" flecha>Pedir una ruta al asesor</Boton>
          </div>
        </section>
      </div>

      <section className="detalle-curso__seccion" aria-labelledby="titulo-temario">
        <h2 id="titulo-temario">Temario</h2>
        <ol className="detalle-curso__temario">
          {curso.temario.map((tema) => <li key={tema}>{tema}</li>)}
        </ol>
      </section>

      {relacionados.length > 0 && (
        <section className="detalle-curso__seccion" aria-labelledby="titulo-relacionados">
          <h2 id="titulo-relacionados">Cursos de la misma categoría</h2>
          <ul className="detalle-curso__relacionados">
            {relacionados.map((otro) => (
              <li key={otro.id}>
                <Boton to={`/explorador-cursos/${otro.id}`} variante="secundario" flecha>{otro.titulo}</Boton>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="detalle-curso__volver">
        <Boton to="/explorador-cursos" variante="secundario">Volver al explorador</Boton>
      </p>
    </main>
  );
}
