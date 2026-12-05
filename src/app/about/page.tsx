import type { Metadata } from "next";
import BloqueLateral from "../../componentes/BloqueLateral";
import Boton from "../../componentes/Boton";
import CabeceraPagina from "../../componentes/CabeceraPagina";
import ListaLateral from "../../componentes/ListaLateral";
import { CATEGORIAS, CURSOS, totalHoras } from "../../datos/cursos";

/* La carpeta app/about con un page.tsx crea la ruta /about (convención de
   archivos del App Router). El título de la pestaña queda «Acerca de Wayra
   — Wayra Academy» gracias a la plantilla del layout. */
export const metadata: Metadata = {
  title: "Acerca de Wayra",
  description:
    "Propósito, equipo y forma de trabajo de Wayra Academy, la plataforma peruana de experiencias de aprendizaje en vivo.",
};

const PRINCIPIOS = [
  {
    titulo: "Aprender haciendo",
    texto: "Cada curso termina en un proyecto real. Las clases en vivo dejan espacio para preguntar y equivocarse.",
  },
  {
    titulo: "Instructores que ejercen",
    texto: "Quien enseña trabaja hoy en lo que enseña. Verificamos su experiencia antes de abrir un curso.",
  },
  {
    titulo: "Accesible para todos",
    texto: "La plataforma se usa con teclado y lector de pantalla, en celular y con «reducir movimiento».",
  },
];

const EQUIPO = [
  { dato: "Equipo docente", apunte: "Profesionales peruanos verificados que diseñan y dictan cada curso." },
  { dato: "Producto y diseño", apunte: "Cuidan que cada experiencia sea clara, accesible y adaptable." },
  { dato: "Desarrollo web", apunte: "Construyen la plataforma con Next.js, React y TypeScript." },
  { dato: "Comunidad", apunte: "Estudiantes que comparten proyectos y aprendizajes en el catálogo." },
];

const DATOS = [
  { dato: `${CURSOS.length} cursos`, apunte: "en el catálogo actual" },
  { dato: `${totalHoras()} horas`, apunte: "de clases en vivo" },
  { dato: `${Object.keys(CATEGORIAS).length} áreas`, apunte: Object.values(CATEGORIAS).join(", ") },
];

/* About (ruta /about). Server Component sin estado ni eventos: todo se
   dibuja en el servidor y no envía JavaScript propio al navegador. Reutiliza
   la disposición con columna lateral de las páginas internas. */
export default function Acerca() {
  return (
    <div className="contenedor disposicion">
      <main id="contenido" className="pagina pagina--en-rejilla">
        <CabeceraPagina titulo="Acerca de Wayra" miga="Acerca">
          Wayra Academy es una plataforma peruana de experiencias de aprendizaje interactivas:
          cursos y talleres en vivo, clases muestra gratuitas y un asesor que te ayuda a elegir
          por dónde empezar.
        </CabeceraPagina>

        <div className="pagina__contenido acerca">
          <section aria-labelledby="titulo-proposito">
            <h2 className="acerca__titulo" id="titulo-proposito">Nuestro propósito</h2>
            <p className="acerca__texto">
              Queremos que aprender tecnología, diseño y negocios digitales en el Perú sea tan
              cercano como conversar con alguien que ya lo hace. «Wayra» significa viento en
              quechua: el impulso que te lleva al siguiente paso.
            </p>
          </section>

          <section aria-labelledby="titulo-principios">
            <h2 className="acerca__titulo" id="titulo-principios">Cómo trabajamos</h2>
            <ol className="pasos acerca__principios">
              {PRINCIPIOS.map((principio, i) => (
                <li className="paso" key={principio.titulo}>
                  <span className="paso__numero" aria-hidden="true">0{i + 1}</span>
                  <h3 className="paso__titulo">{principio.titulo}</h3>
                  <p className="paso__texto">{principio.texto}</p>
                </li>
              ))}
            </ol>
          </section>

          <div className="hero__acciones">
            <Boton to="/explorador-cursos" flecha>Explorar cursos</Boton>
            <Boton to="/clase-muestra" variante="secundario">Ver clase gratis</Boton>
          </div>
        </div>
      </main>

      <aside className="lateral" aria-label="Más sobre Wayra">
        <BloqueLateral titulo="Nuestro equipo">
          <ListaLateral elementos={EQUIPO} />
        </BloqueLateral>
        <BloqueLateral titulo="Wayra en datos" tono="recomendacion">
          <ListaLateral elementos={DATOS} />
        </BloqueLateral>
      </aside>
    </div>
  );
}
