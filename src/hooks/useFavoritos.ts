import { useMemo, useSyncExternalStore } from "react";

/* Cursos y experiencias marcados como favoritos. El estado vive aquí y no en
   cada tarjeta porque los filtros desmontan las tarjetas: un useState local se
   perdería al ocultarlas. Se recuerda entre visitas con localStorage.

   Semana 12 (Next.js): la página llega ya dibujada desde el servidor, que no
   tiene localStorage. Por eso se lee con useSyncExternalStore: en el servidor
   y durante la hidratación vale «sin favoritos» (igual que el HTML recibido) y
   justo después React toma el valor real del navegador. Así no hay error de
   hidratación ni se pisa lo guardado. */

const CLAVE_FAVORITOS = "wayra-favoritos";
const EVENTO_LOCAL = "wayra-favoritos-cambio";
const SIN_FAVORITOS = "[]";

/* Copia en memoria: si el navegador bloquea localStorage, el botón sigue
   funcionando durante la visita; solo no se recuerda al volver. */
let enMemoria = SIN_FAVORITOS;

/* localStorage devuelve texto que cualquiera pudo editar: aunque TypeScript
   conozca el tipo de la aplicación, aquí hay que comprobarlo al ejecutar. */
function interpretar(texto: string | null): string[] {
  if (texto === null) return [];
  try {
    const valor: unknown = JSON.parse(texto);
    if (!Array.isArray(valor)) return [];
    return valor.filter((id): id is string => typeof id === "string");
  } catch {
    return [];
  }
}

/* La «instantánea» es el texto guardado: dos lecturas iguales devuelven el
   mismo string y React no vuelve a dibujar sin motivo. */
function leerTexto(): string {
  try {
    return localStorage.getItem(CLAVE_FAVORITOS) ?? SIN_FAVORITOS;
  } catch {
    return enMemoria;
  }
}

function guardarFavoritos(favoritos: string[]): void {
  enMemoria = JSON.stringify(favoritos);
  try {
    localStorage.setItem(CLAVE_FAVORITOS, enMemoria);
  } catch {
    // Sin almacenamiento queda la copia en memoria.
  }
  // El evento «storage» solo avisa a las OTRAS pestañas; en esta se avisa a mano.
  window.dispatchEvent(new Event(EVENTO_LOCAL));
}

// Con el sitio abierto en dos pestañas, la otra se entera del cambio.
function suscribir(avisar: () => void): () => void {
  function alCambiarEnOtraPestana(evento: StorageEvent) {
    if (evento.key === CLAVE_FAVORITOS) avisar();
  }
  window.addEventListener("storage", alCambiarEnOtraPestana);
  window.addEventListener(EVENTO_LOCAL, avisar);
  return () => {
    window.removeEventListener("storage", alCambiarEnOtraPestana);
    window.removeEventListener(EVENTO_LOCAL, avisar);
  };
}

export function useFavoritos() {
  const texto = useSyncExternalStore(suscribir, leerTexto, () => SIN_FAVORITOS);
  const favoritos = useMemo(() => interpretar(texto), [texto]);

  function esFavorito(id: string): boolean {
    return favoritos.includes(id);
  }

  function alternarFavorito(id: string): void {
    const actuales = interpretar(leerTexto());
    guardarFavoritos(
      actuales.includes(id) ? actuales.filter((favorito) => favorito !== id) : [...actuales, id]
    );
  }

  return { esFavorito, alternarFavorito };
}
