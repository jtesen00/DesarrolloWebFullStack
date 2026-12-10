import { beforeEach, describe, expect, it } from "vitest";
import type { AppNotification } from "../types/notification";
import { MAXIMO_NOTIFICACIONES, STORE_KEY, selectUnreadCount, useAppStore } from "./appStore";

function aviso(id: string, read = false): AppNotification {
  return {
    id,
    title: "Nueva experiencia",
    message: "Se publicó un curso.",
    createdAt: "2026-12-01T15:00:00.000Z",
    type: "NEW_EXPERIENCE",
    read,
  };
}

/* Estado global (Zustand). localStorage lo aporta vitest.setup.ts en memoria. */
describe("appStore", () => {
  beforeEach(() => {
    useAppStore.setState({ notifications: [], theme: "light" });
  });

  it("agrega notificaciones nuevas al inicio y descarta ids repetidos", () => {
    const { addNotification } = useAppStore.getState();
    addNotification(aviso("1"));
    addNotification(aviso("2"));
    addNotification(aviso("1"));
    expect(useAppStore.getState().notifications.map((n) => n.id)).toEqual(["2", "1"]);
  });

  it(`conserva como máximo ${MAXIMO_NOTIFICACIONES} notificaciones`, () => {
    const { addNotification } = useAppStore.getState();
    for (let i = 0; i < MAXIMO_NOTIFICACIONES + 5; i++) addNotification(aviso(String(i)));
    const { notifications } = useAppStore.getState();
    expect(notifications).toHaveLength(MAXIMO_NOTIFICACIONES);
    expect(notifications[0].id).toBe(String(MAXIMO_NOTIFICACIONES + 4));
  });

  it("cuenta y marca como leídas", () => {
    const { addNotification, markAsRead, markAllAsRead } = useAppStore.getState();
    addNotification(aviso("1"));
    addNotification(aviso("2"));
    addNotification(aviso("3", true));
    expect(selectUnreadCount(useAppStore.getState())).toBe(2);
    markAsRead("1");
    expect(selectUnreadCount(useAppStore.getState())).toBe(1);
    markAllAsRead();
    expect(selectUnreadCount(useAppStore.getState())).toBe(0);
  });

  it("persiste solo el tema en localStorage", () => {
    useAppStore.getState().setTheme("dark");
    useAppStore.getState().addNotification(aviso("1"));
    const guardado = JSON.parse(localStorage.getItem(STORE_KEY) ?? "null");
    expect(guardado.state).toEqual({ theme: "dark" });
  });

  it("cambia el tema y actualiza la conexión parcialmente", () => {
    const { setTheme, setConexion } = useAppStore.getState();
    setTheme("dark");
    setConexion({ estado: "conectado", sala: "general" });
    const estado = useAppStore.getState();
    expect(estado.theme).toBe("dark");
    expect(estado.conexion).toMatchObject({ estado: "conectado", sala: "general", ultimoError: null });
  });
});
