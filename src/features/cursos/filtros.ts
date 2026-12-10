import type { Experience, ExperienceCategory, ExperienceLevel } from "../../types/experience";

/* Lógica pura del explorador de cursos: filtrar y ordenar. Vive fuera del
   componente para poder probarla sin navegador (src/features/cursos/filtros.test.ts)
   y para que la página solo se ocupe de pintar y de guardar el estado. */

export type RangoDuracion = "corta" | "media" | "larga";
export type FiltroCategoria = ExperienceCategory | "todas";
export type FiltroNivel = ExperienceLevel | "todos";
export type FiltroDuracion = RangoDuracion | "cualquiera";
export type Orden = "recomendados" | "valoracion" | "duracion-asc" | "duracion-desc" | "titulo";

export interface Filtros {
  categoria: FiltroCategoria;
  nivel: FiltroNivel;
  duracion: FiltroDuracion;
  /* Texto ya normalizado con normalizar(). */
  busqueda: string;
}

export const FILTROS_INICIALES: Filtros = {
  categoria: "todas",
  nivel: "todos",
  duracion: "cualquiera",
  busqueda: "",
};

/* Tramos de duración: los mismos desde la versión en JavaScript sin frameworks. */
export const RANGOS: Record<RangoDuracion, (horas: number) => boolean> = {
  corta: (horas) => horas < 10,
  media: (horas) => horas >= 10 && horas <= 30,
  larga: (horas) => horas > 30,
};

export const ETIQUETAS_ORDEN: Record<Orden, string> = {
  recomendados: "Recomendados",
  valoracion: "Mejor valorados",
  "duracion-asc": "Más cortos primero",
  "duracion-desc": "Más largos primero",
  titulo: "Nombre (A-Z)",
};

/* Pasa a minúsculas y quita las tildes para que "diseno" encuentre "Diseño". */
export function normalizar(texto: string): string {
  return texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

/* Evalúa si un curso cumple a la vez todos los filtros activos. */
export function coincide(curso: Experience, filtros: Filtros): boolean {
  if (filtros.categoria !== "todas" && curso.categoria !== filtros.categoria) return false;
  if (filtros.nivel !== "todos" && curso.nivel !== filtros.nivel) return false;
  if (filtros.duracion !== "cualquiera" && !RANGOS[filtros.duracion](curso.horas)) return false;
  if (filtros.busqueda !== "" && !normalizar(curso.titulo).includes(filtros.busqueda)) return false;
  return true;
}

/* Devuelve una copia ordenada: nunca modifica el catálogo original.
   «recomendados» conserva el orden en que el equipo escribió el catálogo. */
export function ordenar(cursos: readonly Experience[], orden: Orden): Experience[] {
  const copia = [...cursos];
  switch (orden) {
    case "valoracion":
      return copia.sort((a, b) => b.valoracion - a.valoracion);
    case "duracion-asc":
      return copia.sort((a, b) => a.horas - b.horas);
    case "duracion-desc":
      return copia.sort((a, b) => b.horas - a.horas);
    case "titulo":
      return copia.sort((a, b) => a.titulo.localeCompare(b.titulo, "es"));
    default:
      return copia;
  }
}

/* Filtra y ordena en un solo paso: es lo que pinta el explorador. */
export function cursosVisibles(cursos: readonly Experience[], filtros: Filtros, orden: Orden): Experience[] {
  return ordenar(cursos.filter((curso) => coincide(curso, filtros)), orden);
}

/* Texto del aviso de resultados (role="status"), también usado por los lectores de pantalla. */
export function textoResultados(cargando: boolean, visibles: number, total: number): string {
  if (cargando) return "Cargando cursos…";
  if (visibles === 0) return "Ningún curso coincide con estos filtros. Prueba a quitar alguno.";
  if (visibles === 1) return `Mostrando 1 de ${total} cursos`;
  return `Mostrando ${visibles} de ${total} cursos`;
}
