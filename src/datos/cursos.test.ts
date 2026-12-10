import { describe, expect, it } from "vitest";
import { CATEGORIAS, CURSOS, NIVELES, buscarCurso, cursosRelacionados } from "./cursos";

/* Integridad del catálogo: la ruta /explorador-cursos/[id] genera una página
   por id, así que los ids deben ser únicos y aptos para una URL. */
describe("catálogo de cursos", () => {
  it("tiene ids únicos y aptos para URL", () => {
    const ids = CURSOS.map((curso) => curso.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+$/);
  });

  it("cada curso tiene categoría, nivel, temario y valoración válidos", () => {
    for (const curso of CURSOS) {
      expect(CATEGORIAS[curso.categoria]).toBeDefined();
      expect(NIVELES[curso.nivel]).toBeDefined();
      expect(curso.temario.length).toBeGreaterThan(0);
      expect(curso.valoracion).toBeGreaterThanOrEqual(0);
      expect(curso.valoracion).toBeLessThanOrEqual(5);
    }
  });
});

describe("buscarCurso y cursosRelacionados", () => {
  it("encuentra un curso por id y devuelve undefined si no existe", () => {
    expect(buscarCurso("react")?.titulo).toBe("React desde cero");
    expect(buscarCurso("no-existe")).toBeUndefined();
  });

  it("relaciona cursos de la misma categoría sin incluir el propio", () => {
    const react = buscarCurso("react");
    if (!react) throw new Error("Falta el curso react en el catálogo");
    const relacionados = cursosRelacionados(react);
    expect(relacionados.length).toBeLessThanOrEqual(3);
    expect(relacionados.every((c) => c.categoria === react.categoria && c.id !== react.id)).toBe(true);
  });
});
