import { describe, expect, it } from "vitest";
import { aNotificacion, crearNotificacionDePrueba, esEventoDeNotificacion } from "./adaptadorNotificaciones";

/* Lo que llega por el WebSocket es texto que puede venir mal formado: el
   adaptador lo valida antes de que toque el estado de la aplicación. */
const valido = {
  id: "abc",
  title: "Nueva experiencia",
  message: "Se publicó un curso.",
  createdAt: "2026-12-01T15:00:00.000Z",
  type: "NEW_EXPERIENCE",
};

describe("esEventoDeNotificacion", () => {
  it("acepta un evento completo", () => {
    expect(esEventoDeNotificacion(valido)).toBe(true);
  });

  it("rechaza valores que no son objetos", () => {
    expect(esEventoDeNotificacion(null)).toBe(false);
    expect(esEventoDeNotificacion("texto")).toBe(false);
  });

  it("rechaza campos vacíos, fechas inválidas y tipos desconocidos", () => {
    expect(esEventoDeNotificacion({ ...valido, title: "  " })).toBe(false);
    expect(esEventoDeNotificacion({ ...valido, createdAt: "ayer" })).toBe(false);
    expect(esEventoDeNotificacion({ ...valido, type: "SPAM" })).toBe(false);
  });
});

describe("aNotificacion y crearNotificacionDePrueba", () => {
  it("convierte el evento en notificación no leída", () => {
    expect(aNotificacion({ ...valido, type: "NEW_EXPERIENCE" })).toEqual({ ...valido, read: false });
  });

  it("genera eventos de prueba que pasan la validación", () => {
    for (const tipo of ["NEW_EXPERIENCE", "SCHEDULE_CHANGE", "REMINDER"] as const) {
      const evento = crearNotificacionDePrueba(tipo);
      expect(esEventoDeNotificacion(evento)).toBe(true);
      expect(evento.type).toBe(tipo);
    }
  });
});
