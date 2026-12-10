import { CURSOS } from "../../datos/cursos";
import type { ExperienceCategory } from "../../types/experience";

/* Lógica pura del asesor virtual: validación y cálculo de la ruta. Separada
   de la página para probarla sin navegador (src/features/asesor/logica.test.ts). */

export type CampoPregunta = "p1" | "p2" | "p3" | "p4" | "p5" | "objetivo";
export type Respuestas = Record<CampoPregunta, string>;
export type Ritmo = "poco" | "medio" | "mucho";

export interface Ruta {
  nombre: string;
  curso: string;
  ritmo: string;
}

export interface Aviso {
  texto: string;
  esError: boolean;
}

/* Lista ordenada de los nombres de los seis grupos de preguntas. */
export const CAMPOS_PREGUNTAS: readonly CampoPregunta[] = ["p1", "p2", "p3", "p4", "p5", "objetivo"];

export const RESPUESTAS_VACIAS: Respuestas = { p1: "", p2: "", p3: "", p4: "", p5: "", objetivo: "" };

/* Título de un curso del catálogo a partir de su id: así la recomendación
   nunca queda desfasada si el catálogo cambia el nombre de un curso. */
function tituloDe(id: string): string {
  const curso = CURSOS.find((c) => c.id === id);
  if (!curso) throw new Error(`El asesor apunta a un curso que no existe: ${id}`);
  return curso.titulo;
}

/* Catálogo de recomendaciones según área e inicio o experiencia. */
export const CURSOS_ASESOR: Record<ExperienceCategory, { inicial: string; avanzado: string }> = {
  "desarrollo-web": { inicial: tituloDe("frontend"), avanzado: tituloDe("react") },
  "datos-ia": { inicial: tituloDe("datos"), avanzado: tituloDe("python") },
  diseno: { inicial: tituloDe("ux-ui"), avanzado: tituloDe("usabilidad") },
  negocios: { inicial: tituloDe("marketing"), avanzado: tituloDe("finanzas") },
};

/* Ritmo estimado de dedicación semanal. */
export const RITMO_ASESOR: Record<Ritmo, string> = {
  poco: "unas 8 semanas, dedicándole menos de 3 horas por semana",
  medio: "unas 5 semanas, dedicándole de 3 a 6 horas por semana",
  mucho: "unas 3 semanas, dedicándole más de 6 horas por semana",
};

function esArea(valor: string): valor is ExperienceCategory {
  return valor in CURSOS_ASESOR;
}

function esRitmo(valor: string): valor is Ritmo {
  return valor in RITMO_ASESOR;
}

/* Lo mínimo que se lee del <input> del nombre: su estado de validez nativo. */
export interface CampoValidable {
  validity: Pick<ValidityState, "valueMissing" | "tooShort" | "patternMismatch">;
  minLength: number;
}

/* Traduce el estado de validez del campo de nombre a un mensaje en español. */
export function validarNombre(input: CampoValidable | null): string {
  if (!input) return "";
  const estado = input.validity;
  if (estado.valueMissing) return "Escribe tu nombre para personalizar la ruta.";
  if (estado.tooShort) return `El nombre debe tener al menos ${input.minLength} letras.`;
  if (estado.patternMismatch) return "Empieza con una letra y usa solo letras, espacios, apóstrofo o guion.";
  return "";
}

/* Números (1 a 6) de las preguntas sin responder. */
export function preguntasSinResponder(respuestas: Respuestas): number[] {
  return CAMPOS_PREGUNTAS.flatMap((campo, indice) => (respuestas[campo] ? [] : [indice + 1]));
}

/* Genera el texto resumen de campos pendientes bajo el botón de envío. */
export function construirAviso(faltantes: readonly number[], nombreValido: boolean): Aviso {
  const pendientes: string[] = [];
  if (faltantes.length === 1) pendientes.push(`la pregunta ${faltantes[0]}`);
  if (faltantes.length > 1) pendientes.push(`las preguntas ${faltantes.join(", ")}`);
  if (!nombreValido) pendientes.push("tu nombre");

  if (pendientes.length === 0) {
    return { texto: "Todo completo. Pulsa «Ver mi ruta completa».", esError: false };
  }
  return { texto: `Te falta completar ${pendientes.join(" y ")}.`, esError: true };
}

/* Cruza área (p1), tiempo (p2) y experiencia (p3) en una ruta. Devuelve null
   si alguna respuesta no es un valor conocido. */
export function calcularRuta(respuestas: Respuestas, nombre: string): Ruta | null {
  if (!esArea(respuestas.p1) || !esRitmo(respuestas.p2)) return null;
  const area = CURSOS_ASESOR[respuestas.p1];
  return {
    nombre: nombre.trim(),
    curso: respuestas.p3 === "experiencia" ? area.avanzado : area.inicial,
    ritmo: RITMO_ASESOR[respuestas.p2],
  };
}
