import { describe, expect, it } from "vitest";
import { CURSOS } from "../../datos/cursos";
import type { Experience } from "../../types/experience";
import {
  FILTROS_INICIALES,
  coincide,
  cursosVisibles,
  normalizar,
  ordenar,
  textoResultados,
  type Filtros,
} from "./filtros";

function curso(parcial: Partial<Experience>): Experience {
  return {
    id: "x",
    titulo: "Curso",
    texto: "",
    categoria: "desarrollo-web",
    nivel: "principiante",
    horas: 20,
    valoracion: 4,
    temario: [],
    ...parcial,
  };
}

const filtros = (cambios: Partial<Filtros>): Filtros => ({ ...FILTROS_INICIALES, ...cambios });

describe("normalizar", () => {
  it("quita tildes y pasa a minúsculas", () => {
    expect(normalizar("Diseño UX/UI")).toBe("diseno ux/ui");
    expect(normalizar("ANÁLISIS")).toBe("analisis");
  });
});

describe("coincide", () => {
  const react = curso({ titulo: "React desde cero", categoria: "desarrollo-web", nivel: "intermedio", horas: 36 });

  it("sin filtros, todo coincide", () => {
    expect(coincide(react, FILTROS_INICIALES)).toBe(true);
  });

  it("filtra por categoría y nivel", () => {
    expect(coincide(react, filtros({ categoria: "diseno" }))).toBe(false);
    expect(coincide(react, filtros({ nivel: "intermedio" }))).toBe(true);
    expect(coincide(react, filtros({ nivel: "avanzado" }))).toBe(false);
  });

  it("respeta los límites de los tramos de duración", () => {
    expect(coincide(curso({ horas: 9 }), filtros({ duracion: "corta" }))).toBe(true);
    expect(coincide(curso({ horas: 10 }), filtros({ duracion: "corta" }))).toBe(false);
    expect(coincide(curso({ horas: 10 }), filtros({ duracion: "media" }))).toBe(true);
    expect(coincide(curso({ horas: 30 }), filtros({ duracion: "media" }))).toBe(true);
    expect(coincide(curso({ horas: 31 }), filtros({ duracion: "larga" }))).toBe(true);
  });

  it("busca en el título sin importar tildes ni mayúsculas", () => {
    const diseno = curso({ titulo: "Diseño UX/UI para producto digital" });
    expect(coincide(diseno, filtros({ busqueda: normalizar("DISENO") }))).toBe(true);
    expect(coincide(diseno, filtros({ busqueda: normalizar("react") }))).toBe(false);
  });
});

describe("ordenar", () => {
  const lista = [
    curso({ id: "b", titulo: "Bases", horas: 20, valoracion: 4.1 }),
    curso({ id: "a", titulo: "Álgebra", horas: 40, valoracion: 4.9 }),
    curso({ id: "c", titulo: "Cálculo", horas: 8, valoracion: 4.5 }),
  ];

  it("no modifica la lista original", () => {
    const copia = [...lista];
    ordenar(lista, "titulo");
    expect(lista).toEqual(copia);
  });

  it("ordena por valoración, duración y nombre", () => {
    expect(ordenar(lista, "valoracion").map((c) => c.id)).toEqual(["a", "c", "b"]);
    expect(ordenar(lista, "duracion-asc").map((c) => c.id)).toEqual(["c", "b", "a"]);
    expect(ordenar(lista, "duracion-desc").map((c) => c.id)).toEqual(["a", "b", "c"]);
    expect(ordenar(lista, "titulo").map((c) => c.id)).toEqual(["a", "b", "c"]);
    expect(ordenar(lista, "recomendados").map((c) => c.id)).toEqual(["b", "a", "c"]);
  });
});

describe("cursosVisibles con el catálogo real", () => {
  it("devuelve solo cursos de la categoría elegida", () => {
    const visibles = cursosVisibles(CURSOS, filtros({ categoria: "diseno" }), "recomendados");
    expect(visibles.length).toBeGreaterThan(0);
    expect(visibles.every((c) => c.categoria === "diseno")).toBe(true);
  });

  it("una búsqueda sin resultados devuelve una lista vacía", () => {
    expect(cursosVisibles(CURSOS, filtros({ busqueda: "zzzz" }), "recomendados")).toEqual([]);
  });
});

describe("textoResultados", () => {
  it("cubre los estados de carga, vacío, uno y varios", () => {
    expect(textoResultados(true, 0, 10)).toBe("Cargando cursos…");
    expect(textoResultados(false, 0, 10)).toMatch(/Ningún curso coincide/);
    expect(textoResultados(false, 1, 10)).toBe("Mostrando 1 de 10 cursos");
    expect(textoResultados(false, 4, 10)).toBe("Mostrando 4 de 10 cursos");
  });
});
