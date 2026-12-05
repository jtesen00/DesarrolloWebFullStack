"use client";

import { m, useReducedMotion } from "motion/react";
import { pulsoFavorito } from "../animaciones/tarjeta";
import { useFavoritos } from "../hooks/useFavoritos";
import Boton from "./Boton";

interface BotonFavoritoProps {
  id: string;
  titulo: string;
}

/* Botón Favorito (semana 12, Actividad 4): el ejemplo mínimo de Client
   Component. Necesita el navegador por tres cosas que el servidor no tiene:
   un evento (onClick), estado que cambia (favorito sí/no) y una API del
   navegador (localStorage, vía useFavoritos). Todo lo demás de la tarjeta que
   lo contiene se queda en el servidor: este archivo es la única «isla» que se
   hidrata. Recibe solo datos serializables (dos strings) desde el servidor. */
export default function BotonFavorito({ id, titulo }: BotonFavoritoProps) {
  const { esFavorito, alternarFavorito } = useFavoritos();
  const reducirMovimiento = useReducedMotion();
  const activo = esFavorito(id);

  return (
    <Boton variante={activo ? "primario" : "secundario"} aria-pressed={activo} onClick={() => alternarFavorito(id)}>
      <m.span
        className="curso__estrella"
        aria-hidden="true"
        initial={false}
        animate={activo && !reducirMovimiento ? pulsoFavorito : { scale: 1 }}
      >
        {activo ? "★" : "☆"}
      </m.span>
      {activo ? "Quitar de favoritos" : "Agregar a favoritos"}
      <span className="visualmente-oculto">: {titulo}</span>
    </Boton>
  );
}
