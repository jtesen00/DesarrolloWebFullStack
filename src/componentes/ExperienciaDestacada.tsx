import Chakana from "./Chakana";
import BotonFavorito from "./BotonFavorito";
import { getExperienciaDestacada } from "../features/catalog/servidor";

/* La API devuelve los textos en minúscula. */
function capitalizar(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/* Tarjeta de experiencia de la portada (semana 12, Actividades 4 y 5).
   Server Component asíncrono: espera a la API en el servidor y entrega el
   HTML ya armado. Lo único interactivo, el botón Favorito, es un Client
   Component aparte. Si la API falla, el bloque explica qué pasó y el resto
   de la página sigue funcionando. Se usa dentro de <Suspense> en app/page.tsx:
   mientras llega el dato se ve el esqueleto y el resto de la portada ya está
   en pantalla. */
export default async function ExperienciaDestacada() {
  const resultado = await getExperienciaDestacada();

  if (!resultado.ok) {
    return (
      <div className="curso destacada__error" role="status">
        <p><strong>{resultado.mensaje}</strong></p>
        <p className="curso__texto">
          La API de la comunidad no respondió. El resto de Wayra funciona con normalidad; vuelve a intentarlo en unos minutos.
        </p>
      </div>
    );
  }

  const { experiencia, autor } = resultado;
  const titulo = capitalizar(experiencia.title);

  return (
    <article className="curso destacada__tarjeta" aria-labelledby="titulo-destacada">
      <div className="curso__portada" aria-hidden="true">
        <Chakana />
      </div>
      <div className="curso__categoria">
        <p>Experiencia n.º {experiencia.id}</p>
        <p>{autor ? autor.name : `Anfitrión ${experiencia.userId}`}</p>
      </div>
      <h3 className="curso__titulo" id="titulo-destacada">{titulo}</h3>
      <p className="curso__texto">{capitalizar(experiencia.body)}</p>
      {autor && <p className="destacada__autor">Compartida por {autor.name} · {autor.company.name}</p>}
      <div className="curso__acciones">
        <BotonFavorito id={`comunidad-${experiencia.id}`} titulo={titulo} />
      </div>
    </article>
  );
}

/* Mismo tamaño aproximado que la tarjeta: al llegar el dato no empuja el
   contenido de abajo (CLS). */
export function ExperienciaDestacadaCargando() {
  return (
    <div className="curso curso--cargando destacada__tarjeta" aria-hidden="true">
      <span className="curso__esqueleto"></span>
      <span className="curso__esqueleto"></span>
      <span className="curso__esqueleto"></span>
    </div>
  );
}
