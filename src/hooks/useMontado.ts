import { useSyncExternalStore } from "react";

const sinSuscripcion = () => () => {};

/* false en el servidor y durante la hidratación; true después, en el
   navegador. Sirve para lo que solo se conoce en el cliente (localStorage,
   preferencia del sistema): el primer render del navegador tiene que ser
   idéntico al HTML del servidor o React avisa de un error de hidratación. */
export function useMontado(): boolean {
  return useSyncExternalStore(sinSuscripcion, () => true, () => false);
}
