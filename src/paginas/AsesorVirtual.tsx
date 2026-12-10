"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import CabeceraPagina from "../componentes/CabeceraPagina";
import BloqueLateral from "../componentes/BloqueLateral";
import Saludo from "../componentes/Saludo";
import {
  CAMPOS_PREGUNTAS,
  RESPUESTAS_VACIAS,
  calcularRuta,
  construirAviso,
  preguntasSinResponder,
  validarNombre,
  type CampoPregunta,
  type Respuestas,
  type Ruta,
} from "../features/asesor/logica";

/* La validación y el cálculo de la ruta viven en src/features/asesor/logica.ts
   (funciones puras con pruebas); este componente solo guarda el estado y pinta. */

function esCampoPregunta(nombre: string): nombre is CampoPregunta {
  return (CAMPOS_PREGUNTAS as readonly string[]).includes(nombre);
}

export default function AsesorVirtual() {
  const [respuestas, setRespuestas] = useState<Respuestas>(RESPUESTAS_VACIAS);
  const [nombre, setNombre] = useState("");
  const [intentoEnvio, setIntentoEnvio] = useState(false);
  const [preguntasFaltantes, setPreguntasFaltantes] = useState<number[]>([]);
  const [errorNombre, setErrorNombre] = useState("");
  const [aviso, setAviso] = useState("");
  const [avisoError, setAvisoError] = useState(false);
  const [rutaCalculada, setRutaCalculada] = useState<Ruta | null>(null);

  const refFormulario = useRef<HTMLFormElement>(null);
  const refNombre = useRef<HTMLInputElement>(null);

  function alCambiarRadio(evento: ChangeEvent<HTMLInputElement>) {
    const { name, value } = evento.target;
    if (!esCampoPregunta(name)) return;
    setRespuestas({ ...respuestas, [name]: value });

    // Se retira la advertencia visual del grupo en cuanto se responde.
    const numeroPregunta = CAMPOS_PREGUNTAS.indexOf(name) + 1;
    const nuevasFaltantes = preguntasFaltantes.filter((num) => num !== numeroPregunta);
    setPreguntasFaltantes(nuevasFaltantes);

    // Actualiza en tiempo real los mensajes solo si ya se intentó enviar.
    if (intentoEnvio) {
      const nombreValido = validarNombre(refNombre.current) === "";
      const resultadoAviso = construirAviso(nuevasFaltantes, nombreValido);
      setAviso(resultadoAviso.texto);
      setAvisoError(resultadoAviso.esError);
    }
  }

  function alCambiarNombre(evento: ChangeEvent<HTMLInputElement>) {
    setNombre(evento.target.value);

    // Con cada tecla se actualiza el error del nombre tras el primer envío.
    if (intentoEnvio) {
      const errorNom = validarNombre(evento.target);
      setErrorNombre(errorNom);
      const resultadoAviso = construirAviso(preguntasFaltantes, errorNom === "");
      setAviso(resultadoAviso.texto);
      setAvisoError(resultadoAviso.esError);
    }
  }

  function alEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setIntentoEnvio(true);

    // Revisar qué preguntas faltan responder de las seis.
    const faltantes = preguntasSinResponder(respuestas);
    setPreguntasFaltantes(faltantes);

    // Validar el campo de texto con la Constraint Validation API.
    const errorNom = validarNombre(refNombre.current);
    setErrorNombre(errorNom);
    const nombreValido = errorNom === "";

    // Si existen campos pendientes, mostrar advertencias y enfocar el primero inválido.
    if (faltantes.length > 0 || !nombreValido) {
      const resultadoAviso = construirAviso(faltantes, nombreValido);
      setAviso(resultadoAviso.texto);
      setAvisoError(resultadoAviso.esError);
      setRutaCalculada(null);

      // :invalid es marcado por el navegador según required, minlength y pattern.
      refFormulario.current?.querySelector<HTMLElement>(":invalid")?.focus();
      return;
    }

    // Validación exitosa: calcular y exhibir la ruta.
    setAviso("Listo: cruzamos tus seis respuestas.");
    setAvisoError(false);
    setRutaCalculada(calcularRuta(respuestas, nombre));
  }

  return (
    <div className="contenedor disposicion">
      <main id="contenido" className="pagina pagina--en-rejilla">
        <CabeceraPagina titulo="Asesor virtual de ruta de aprendizaje" miga="Asesor virtual">
          Seis preguntas sobre tus intereses, tu tiempo disponible y tu objetivo. La última te muestra
          una recomendación apenas la respondes; cuando las hayas contestado todas y nos digas tu nombre,
          el botón del final cruza las seis y te propone una ruta con curso y ritmo de estudio.
        </CabeceraPagina>

        <div className="pagina__contenido">
        <form
          ref={refFormulario}
          className="test"
          id="form-asesor"
          aria-label="Test del asesor virtual"
          noValidate
          onSubmit={alEnviar}
        >
          <div
            className={`test__pregunta${preguntasFaltantes.includes(1) ? " test__grupo--falta" : ""}`}
            role="group"
            aria-labelledby="p1-titulo"
          >
            <h2 className="test__titulo" id="p1-titulo">1. ¿Qué área te interesa más?</h2>
            <div className="test__opciones">
              <label>
                <input
                  type="radio"
                  name="p1"
                  value="desarrollo-web"
                  checked={respuestas.p1 === "desarrollo-web"}
                  onChange={alCambiarRadio}
                  required
                />{" "}
                Desarrollo web
              </label>
              <label>
                <input
                  type="radio"
                  name="p1"
                  value="datos-ia"
                  checked={respuestas.p1 === "datos-ia"}
                  onChange={alCambiarRadio}
                />{" "}
                Datos e inteligencia artificial
              </label>
              <label>
                <input
                  type="radio"
                  name="p1"
                  value="diseno"
                  checked={respuestas.p1 === "diseno"}
                  onChange={alCambiarRadio}
                />{" "}
                Diseño
              </label>
              <label>
                <input
                  type="radio"
                  name="p1"
                  value="negocios"
                  checked={respuestas.p1 === "negocios"}
                  onChange={alCambiarRadio}
                />{" "}
                Negocios digitales
              </label>
            </div>
          </div>

          <div
            className={`test__pregunta${preguntasFaltantes.includes(2) ? " test__grupo--falta" : ""}`}
            role="group"
            aria-labelledby="p2-titulo"
          >
            <h2 className="test__titulo" id="p2-titulo">2. ¿Cuánto tiempo puedes dedicar por semana?</h2>
            <div className="test__opciones">
              <label>
                <input
                  type="radio"
                  name="p2"
                  value="poco"
                  checked={respuestas.p2 === "poco"}
                  onChange={alCambiarRadio}
                  required
                />{" "}
                Menos de 3 horas
              </label>
              <label>
                <input
                  type="radio"
                  name="p2"
                  value="medio"
                  checked={respuestas.p2 === "medio"}
                  onChange={alCambiarRadio}
                />{" "}
                Entre 3 y 6 horas
              </label>
              <label>
                <input
                  type="radio"
                  name="p2"
                  value="mucho"
                  checked={respuestas.p2 === "mucho"}
                  onChange={alCambiarRadio}
                />{" "}
                Más de 6 horas
              </label>
            </div>
          </div>

          <div
            className={`test__pregunta${preguntasFaltantes.includes(3) ? " test__grupo--falta" : ""}`}
            role="group"
            aria-labelledby="p3-titulo"
          >
            <h2 className="test__titulo" id="p3-titulo">3. ¿Cuál es tu nivel actual?</h2>
            <div className="test__opciones">
              <label>
                <input
                  type="radio"
                  name="p3"
                  value="cero"
                  checked={respuestas.p3 === "cero"}
                  onChange={alCambiarRadio}
                  required
                />{" "}
                Nunca programé ni diseñé nada
              </label>
              <label>
                <input
                  type="radio"
                  name="p3"
                  value="basico"
                  checked={respuestas.p3 === "basico"}
                  onChange={alCambiarRadio}
                />{" "}
                Ya sé lo básico
              </label>
              <label>
                <input
                  type="radio"
                  name="p3"
                  value="experiencia"
                  checked={respuestas.p3 === "experiencia"}
                  onChange={alCambiarRadio}
                />{" "}
                Tengo experiencia previa
              </label>
            </div>
          </div>

          <div
            className={`test__pregunta${preguntasFaltantes.includes(4) ? " test__grupo--falta" : ""}`}
            role="group"
            aria-labelledby="p4-titulo"
          >
            <h2 className="test__titulo" id="p4-titulo">4. ¿Cómo prefieres aprender?</h2>
            <div className="test__opciones">
              <label>
                <input
                  type="radio"
                  name="p4"
                  value="teoria"
                  checked={respuestas.p4 === "teoria"}
                  onChange={alCambiarRadio}
                  required
                />{" "}
                Con la teoría primero
              </label>
              <label>
                <input
                  type="radio"
                  name="p4"
                  value="practica"
                  checked={respuestas.p4 === "practica"}
                  onChange={alCambiarRadio}
                />{" "}
                Con proyectos prácticos desde el inicio
              </label>
            </div>
          </div>

          <div
            className={`test__pregunta${preguntasFaltantes.includes(5) ? " test__grupo--falta" : ""}`}
            role="group"
            aria-labelledby="p5-titulo"
          >
            <h2 className="test__titulo" id="p5-titulo">5. ¿Qué certificación buscas?</h2>
            <div className="test__opciones">
              <label>
                <input
                  type="radio"
                  name="p5"
                  value="constancia"
                  checked={respuestas.p5 === "constancia"}
                  onChange={alCambiarRadio}
                  required
                />{" "}
                Constancia de horas
              </label>
              <label>
                <input
                  type="radio"
                  name="p5"
                  value="certificado"
                  checked={respuestas.p5 === "certificado"}
                  onChange={alCambiarRadio}
                />{" "}
                Certificado digital verificable
              </label>
              <label>
                <input
                  type="radio"
                  name="p5"
                  value="ambas"
                  checked={respuestas.p5 === "ambas"}
                  onChange={alCambiarRadio}
                />{" "}
                Ambas
              </label>
            </div>
          </div>

          <div
            className={`test__final${preguntasFaltantes.includes(6) ? " test__grupo--falta" : ""}`}
            role="group"
            aria-labelledby="p6-titulo"
          >
            <h2 className="test__titulo" id="p6-titulo">6. ¿Cuál es tu objetivo principal ahora mismo?</h2>
            <div className="test__opciones">
              <div className="test__opcion">
                <input
                  type="radio"
                  name="objetivo"
                  value="empleo"
                  id="obj-empleo"
                  checked={respuestas.objetivo === "empleo"}
                  onChange={alCambiarRadio}
                  required
                />
                <label htmlFor="obj-empleo">Conseguir mi primer empleo en tecnología</label>
              </div>
              <div className="test__opcion">
                <input
                  type="radio"
                  name="objetivo"
                  value="mejora"
                  id="obj-mejora"
                  checked={respuestas.objetivo === "mejora"}
                  onChange={alCambiarRadio}
                />
                <label htmlFor="obj-mejora">Mejorar en mi trabajo actual</label>
              </div>
              <div className="test__opcion">
                <input
                  type="radio"
                  name="objetivo"
                  value="emprender"
                  id="obj-emprender"
                  checked={respuestas.objetivo === "emprender"}
                  onChange={alCambiarRadio}
                />
                <label htmlFor="obj-emprender">Emprender mi propio proyecto</label>
              </div>
              <div className="test__opcion">
                <input
                  type="radio"
                  name="objetivo"
                  value="curiosidad"
                  id="obj-curiosidad"
                  checked={respuestas.objetivo === "curiosidad"}
                  onChange={alCambiarRadio}
                />
                <label htmlFor="obj-curiosidad">Aprender por curiosidad, sin apuro</label>
              </div>
            </div>
          </div>

          <div className="test__dato">
            <label className="test__etiqueta" htmlFor="nombre-asesor">
              Por último, ¿cómo te llamas?
            </label>
            <p className="test__ayuda" id="nombre-ayuda">
              Solo lo usamos para escribirte la ruta en esta página. No se envía a ningún lado.
            </p>
            <input
              ref={refNombre}
              className="test__campo"
              type="text"
              id="nombre-asesor"
              name="nombre"
              value={nombre}
              onChange={alCambiarNombre}
              required
              minLength={2}
              maxLength={40}
              pattern="\p{L}[\p{L} '\-]*"
              autoComplete="given-name"
              aria-describedby="nombre-ayuda nombre-error"
              aria-invalid={errorNombre !== "" ? "true" : "false"}
            />
            <p className="test__error" id="nombre-error">{errorNombre}</p>
          </div>

          <div className="test__accion">
            <button type="submit" className="boton boton--primario boton--flecha boton--grande" id="ver-ruta">
              Ver mi ruta completa
            </button>
            <p
              className={`test__aviso-validacion${avisoError ? " test__aviso-validacion--error" : ""}`}
              id="aviso-ruta"
              role="status"
            >
              {aviso}
            </p>
          </div>
        </form>
        </div>
      </main>

      <aside className="lateral" aria-label="Tu recomendación">
        <div className="lateral__bloque lateral__bloque--fijo lateral__bloque--recomendacion">
          <h2 className="lateral__titulo">Tu recomendación</h2>

          <p className="lateral__texto test__aviso">
            Responde la pregunta 6 y tu ruta aparece aquí mismo, sin recargar la página.
          </p>

          <div className="test__resultados" hidden={Boolean(rutaCalculada)}>
            <p className="test__resultado" id="resultado-empleo">
              Tu ruta: empieza con <strong>Frontend con HTML5, CSS3 y JavaScript</strong> y sigue con{" "}
              <strong>React desde cero</strong> — es la combinación que más piden las vacantes junior.
            </p>
            <p className="test__resultado" id="resultado-mejora">
              Tu ruta: un curso intermedio como <strong>React desde cero</strong> o{" "}
              <strong>Fundamentos de análisis de datos</strong>, según el área en la que ya trabajas.
            </p>
            <p className="test__resultado" id="resultado-emprender">
              Tu ruta: <strong>Marketing digital para emprendedores</strong> primero, y{" "}
              <strong>Frontend con HTML5, CSS3 y JavaScript</strong> para poder construir tu propia página.
            </p>
            <p className="test__resultado" id="resultado-curiosidad">
              Tu ruta: sin apuro, empieza por una <Link href="/clase-muestra">clase muestra gratis</Link>{" "}
              y decide desde ahí qué curso completo te interesa más.
            </p>
          </div>

          {/* <div> y no <p>: Saludo ya trae su propio párrafo. */}
          <div className="test__ruta" id="ruta-completa" hidden={!rutaCalculada}>
            {rutaCalculada && (
              <>
                <Saludo nombre={rutaCalculada.nombre} mensaje="Esta es tu ruta:" />
                <p className="test__ruta-texto">
                  Empieza por <strong>{rutaCalculada.curso}</strong>. Al ritmo que indicaste, te llevaría {rutaCalculada.ritmo}.
                </p>
              </>
            )}
          </div>
        </div>

        <BloqueLateral titulo="Cómo funciona">
          <p className="lateral__texto">
            La sexta pregunta calcula una recomendación al instante con el selector CSS{" "}
            <strong>:has()</strong>, sin JavaScript. El botón del final va más allá: comprueba
            que hayas respondido las seis y cruza área, nivel y tiempo disponible para proponerte un ritmo.
          </p>
        </BloqueLateral>
      </aside>
    </div>
  );
}
