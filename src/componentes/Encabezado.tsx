"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import BotonTema from "./BotonTema";
import Chakana from "./Chakana";
import Boton from "./Boton";
import CentroNotificaciones from "./CentroNotificaciones";
import ModalAcceso from "./ModalAcceso";
import { selectEsOscuro, useAppStore } from "../store/appStore";
import { cambiarTema } from "../servicios/sincronizacionTema";
import { useMontado } from "../hooks/useMontado";

/* «page» en la página exacta; «true» dentro de su sección (por ejemplo el
   detalle /explorador-cursos/react sigue marcando «Cursos»). */
function enlaceActual(pathname: string, destino: string): "page" | "true" | undefined {
  if (pathname === destino) return "page";
  if (destino !== "/" && pathname.startsWith(`${destino}/`)) return "true";
  return undefined;
}

const ENLACES = [
  { texto: "Inicio", destino: "/" },
  { texto: "Cursos", destino: "/explorador-cursos" },
  { texto: "Experiencias", destino: "/experiencias" },
  { texto: "Clase gratis", destino: "/clase-muestra" },
  { texto: "Asesor virtual", destino: "/asesor-virtual" },
  { texto: "Acerca", destino: "/about" },
];

/* Encabezado del sitio (Client Component). Necesita el navegador por cuatro
   motivos: el menú de celular (estado), el tema (store Zustand persistido en
   localStorage), el modal de acceso (estado y <dialog>) y el enlace activo,
   que sale de usePathname(). Se monta una sola vez desde app/layout.tsx y no
   se vuelve a crear al cambiar de página. */
export default function Encabezado() {
  const pathname = usePathname();
  const montado = useMontado();
  // El servidor no conoce el tema guardado: hasta hidratar se dibuja como
  // «claro» para coincidir con su HTML. El color real ya lo puso el script
  // del <head> sobre <html>, así que no hay parpadeo.
  const oscuro = useAppStore(selectEsOscuro) && montado;
  const [accesoAbierto, setAccesoAbierto] = useState(false);

  // El menú de celular sigue siendo una casilla real (foco y teclado
  // nativos); React solo la controla para cerrarla al elegir un enlace.
  const [menuAbierto, setMenuAbierto] = useState(false);
  const cerrarMenu = () => setMenuAbierto(false);

  return (
    <header className="encabezado">
      <div className="encabezado__interior contenedor">

        <Link className="marca" href="/" onClick={cerrarMenu}>
          <Chakana className="marca__logo" />
          <span className="marca__nombre">wayra</span>
        </Link>

        <CentroNotificaciones />

        <BotonTema oscuro={oscuro} onAlternar={() => cambiarTema(oscuro ? "light" : "dark")} />

        <nav className="navegacion" aria-label="Navegación principal">
          <input
            type="checkbox"
            id="interruptor-menu"
            className="navegacion__interruptor"
            aria-label="Abrir menú de navegación"
            checked={menuAbierto}
            onChange={(evento) => setMenuAbierto(evento.target.checked)}
          />
          <label htmlFor="interruptor-menu" className="navegacion__boton" aria-hidden="true">
            <span className="navegacion__linea"></span>
            <span className="navegacion__linea"></span>
            <span className="navegacion__linea"></span>
          </label>
          <ul className="navegacion__lista">
            {ENLACES.map((enlace) => (
              <li key={enlace.destino}>
                {/* Equivale al NavLink de React Router: aria-current marca la
                    página actual y el CSS la resalta. */}
                <Link
                  href={enlace.destino}
                  aria-current={enlaceActual(pathname, enlace.destino)}
                  onClick={cerrarMenu}
                >
                  {enlace.texto}
                </Link>
              </li>
            ))}
            <li className="navegacion__solo-movil">
              <button type="button" className="navegacion__acceso" onClick={() => { cerrarMenu(); setAccesoAbierto(true); }}>
                Ingresar
              </button>
            </li>
            <li className="navegacion__solo-movil">
              <Boton variante="primario" flecha to="/clase-muestra" onClick={cerrarMenu}>Empieza gratis</Boton>
            </li>
          </ul>
        </nav>

        <div className="encabezado__acciones">
          <button type="button" className="navegacion__acceso" onClick={() => setAccesoAbierto(true)}>Ingresar</button>
          <Boton variante="primario" flecha to="/clase-muestra">Empieza gratis</Boton>
        </div>

      </div>

      <ModalAcceso abierto={accesoAbierto} onCerrar={() => setAccesoAbierto(false)} />
    </header>
  );
}
