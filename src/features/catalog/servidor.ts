/* Datos de la comunidad que se piden DESDE EL SERVIDOR (semana 12, Actividad 5).
   Lo llama un Server Component asíncrono (ExperienciaDestacada): el navegador
   recibe el HTML ya con el dato, sin JavaScript extra ni una segunda petición.
   La API es la misma JSONPlaceholder del catálogo (api.ts, que se consulta
   desde el navegador con TanStack Query porque allí el usuario pagina). */

import type { Experience } from "./api";

export interface Autor {
  id: number;
  name: string;
  company: { name: string };
}

export type ResultadoDestacada =
  | { ok: true; experiencia: Experience; autor: Autor | null }
  | { ok: false; mensaje: string };

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://jsonplaceholder.typicode.com";

/* Estrategia de caché declarada a propósito (en Next.js 15 fetch ya NO guarda
   en caché por defecto): revalidate 3600 = la respuesta se reutiliza durante
   una hora para todas las visitas y después se vuelve a pedir en segundo
   plano (ISR). El contenido de la comunidad no cambia minuto a minuto, así que
   no tiene sentido pedirlo en cada visita (no-store) ni congelarlo para
   siempre (force-cache). */
export const REVALIDAR_SEGUNDOS = 3600;

export const ID_DESTACADA = 3;

function esExperience(valor: unknown): valor is Experience {
  const v = valor as Partial<Experience> | null;
  return typeof v === "object" && v !== null && typeof v.id === "number" &&
    typeof v.userId === "number" && typeof v.title === "string" && typeof v.body === "string";
}

function esAutor(valor: unknown): valor is Autor {
  const v = valor as Partial<Autor> | null;
  return typeof v === "object" && v !== null && typeof v.id === "number" &&
    typeof v.name === "string" && typeof v.company?.name === "string";
}

async function pedirJson(ruta: string): Promise<unknown> {
  const respuesta = await fetch(`${API_URL}${ruta}`, { next: { revalidate: REVALIDAR_SEGUNDOS } });
  // fetch no falla con un 404 o un 500: hay que comprobarlo a mano.
  if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status} en ${ruta}`);
  return respuesta.json();
}

/* Nunca lanza: devuelve el dato o un error ya explicado para la interfaz. Así
   un fallo de la API solo afecta a este bloque y no a toda la página. El
   detalle técnico queda en el registro del servidor (terminal de npm run dev). */
export async function getExperienciaDestacada(id = ID_DESTACADA): Promise<ResultadoDestacada> {
  try {
    const experiencia = await pedirJson(`/posts/${id}`);
    if (!esExperience(experiencia)) throw new Error("Formato inesperado de /posts");

    // El autor es un dato secundario: si falla, se muestra la experiencia igual.
    let autor: Autor | null = null;
    try {
      const datos = await pedirJson(`/users/${experiencia.userId}`);
      if (esAutor(datos)) autor = datos;
    } catch (error) {
      console.error("Experiencia destacada (autor):", error);
    }

    return { ok: true, experiencia, autor };
  } catch (error) {
    console.error("Experiencia destacada:", error);
    return { ok: false, mensaje: "No pudimos cargar la experiencia destacada de la comunidad." };
  }
}
