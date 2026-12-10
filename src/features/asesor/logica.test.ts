import { describe, expect, it } from "vitest";
import {
  RESPUESTAS_VACIAS,
  calcularRuta,
  construirAviso,
  preguntasSinResponder,
  validarNombre,
  type CampoValidable,
  type Respuestas,
} from "./logica";

function campo(validez: Partial<CampoValidable["validity"]>, minLength = 2): CampoValidable {
  return {
    validity: { valueMissing: false, tooShort: false, patternMismatch: false, ...validez },
    minLength,
  };
}

const completas: Respuestas = {
  p1: "desarrollo-web",
  p2: "medio",
  p3: "cero",
  p4: "practica",
  p5: "certificado",
  objetivo: "empleo",
};

describe("validarNombre", () => {
  it("traduce cada error de validez a un mensaje comprensible", () => {
    expect(validarNombre(campo({ valueMissing: true }))).toMatch(/Escribe tu nombre/);
    expect(validarNombre(campo({ tooShort: true }, 2))).toBe("El nombre debe tener al menos 2 letras.");
    expect(validarNombre(campo({ patternMismatch: true }))).toMatch(/Empieza con una letra/);
  });

  it("devuelve cadena vacía si el campo es válido o no existe", () => {
    expect(validarNombre(campo({}))).toBe("");
    expect(validarNombre(null)).toBe("");
  });
});

describe("preguntasSinResponder", () => {
  it("lista las seis preguntas si no hay respuestas", () => {
    expect(preguntasSinResponder(RESPUESTAS_VACIAS)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("solo devuelve las que faltan", () => {
    expect(preguntasSinResponder({ ...completas, p2: "", objetivo: "" })).toEqual([2, 6]);
    expect(preguntasSinResponder(completas)).toEqual([]);
  });
});

describe("construirAviso", () => {
  it("indica todo completo cuando no falta nada", () => {
    expect(construirAviso([], true)).toEqual({ texto: "Todo completo. Pulsa «Ver mi ruta completa».", esError: false });
  });

  it("enumera lo pendiente en singular y plural", () => {
    expect(construirAviso([3], true).texto).toBe("Te falta completar la pregunta 3.");
    expect(construirAviso([1, 4], false)).toEqual({
      texto: "Te falta completar las preguntas 1, 4 y tu nombre.",
      esError: true,
    });
  });
});

describe("calcularRuta", () => {
  it("recomienda el curso inicial a quien empieza", () => {
    const ruta = calcularRuta(completas, "  Ana  ");
    expect(ruta).toEqual({
      nombre: "Ana",
      curso: "Frontend con HTML5, CSS3 y JavaScript",
      ritmo: "unas 5 semanas, dedicándole de 3 a 6 horas por semana",
    });
  });

  it("recomienda el curso avanzado a quien ya tiene experiencia", () => {
    expect(calcularRuta({ ...completas, p3: "experiencia" }, "Ana")?.curso).toBe("React desde cero");
  });

  it("devuelve null ante respuestas desconocidas", () => {
    expect(calcularRuta({ ...completas, p1: "astronomia" }, "Ana")).toBeNull();
    expect(calcularRuta({ ...completas, p2: "" }, "Ana")).toBeNull();
  });
});
