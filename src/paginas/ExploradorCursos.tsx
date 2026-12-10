"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import CabeceraPagina from "../componentes/CabeceraPagina";
import { ExperienceCard } from "../componentes/ExperienceCard";
import Boton from "../componentes/Boton";
import { CURSOS } from "../datos/cursos";
import {
  ETIQUETAS_ORDEN,
  FILTROS_INICIALES,
  cursosVisibles,
  normalizar,
  textoResultados,
  type FiltroCategoria,
  type FiltroDuracion,
  type FiltroNivel,
  type Filtros,
  type Orden,
} from "../features/cursos/filtros";
import { useCargaSimulada } from "../hooks/useCargaSimulada";
import { useFavoritos } from "../hooks/useFavoritos";

/* Enlaces antiguos con ?curso=id: abre el temario de ese curso y lo centra. */
function abrirCurso(id: string): void {
  const tarjeta = document.getElementById(id);
  if (!tarjeta) return;
  tarjeta.querySelector("details")?.setAttribute("open", "");
  tarjeta.scrollIntoView({ block: "center" });
}

export default function ExploradorCursos() {
  const [categoria, setCategoria] = useState<FiltroCategoria>(FILTROS_INICIALES.categoria);
  const [nivel, setNivel] = useState<FiltroNivel>(FILTROS_INICIALES.nivel);
  const [duracion, setDuracion] = useState<FiltroDuracion>(FILTROS_INICIALES.duracion);
  const [busqueda, setBusqueda] = useState<string>("");
  const [orden, setOrden] = useState<Orden>("recomendados");

  const cursoPedido = useSearchParams().get("curso");

  // useRef guarda el <input> para devolverle el foco al limpiar: sin él, el foco se perdería
  // porque el botón "Limpiar filtros" desaparece al volver todo a su valor inicial.
  const inputBusqueda = useRef<HTMLInputElement>(null);

  // useCargaSimulada mantiene la referencia estática de CURSOS para no reejecutar el efecto.
  const { cargando, datos: cursos } = useCargaSimulada(CURSOS);

  const { esFavorito, alternarFavorito } = useFavoritos();

  const filtros: Filtros = { categoria, nivel, duracion, busqueda: normalizar(busqueda.trim()) };

  const hayFiltros =
    categoria !== "todas" || nivel !== "todos" || duracion !== "cualquiera" || busqueda.trim() !== "";

  function limpiarFiltros() {
    setCategoria(FILTROS_INICIALES.categoria);
    setNivel(FILTROS_INICIALES.nivel);
    setDuracion(FILTROS_INICIALES.duracion);
    setBusqueda("");
    inputBusqueda.current?.focus();
  }

  useEffect(() => {
    if (cargando || !cursoPedido) return;
    abrirCurso(cursoPedido);
  }, [cargando, cursoPedido]);

  // Los cursos visibles se derivan del estado: no se guarda una segunda lista.
  const visibles = cursosVisibles(cursos, filtros, orden);
  const esVacio = !cargando && visibles.length === 0;

  return (
    <main id="contenido" className="contenedor">
      <CabeceraPagina titulo="Explorador interactivo de cursos" miga="Explorador de cursos">
        Filtra por categoría, nivel y duración, busca por nombre u ordena la lista: se actualiza
        mientras eliges, sin recargar la página. Cada curso tiene su propia página de detalle.
      </CabeceraPagina>

      <div className="filtros">
        <div className={`filtros__campo${busqueda.trim() !== "" ? " filtros__campo--activo" : ""}`}>
          <label htmlFor="busqueda-curso">Buscar por nombre</label>
          <input
            ref={inputBusqueda}
            type="search"
            id="busqueda-curso"
            placeholder="Por ejemplo: React"
            maxLength={60}
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
          />
        </div>

        <div className={`filtros__campo${categoria !== "todas" ? " filtros__campo--activo" : ""}`}>
          <label htmlFor="filtro-categoria">Categoría</label>
          <select
            id="filtro-categoria"
            value={categoria}
            onChange={(evento) => setCategoria(evento.target.value as FiltroCategoria)}
          >
            <option value="todas">Todas las categorías</option>
            <option value="desarrollo-web">Desarrollo web</option>
            <option value="datos-ia">Datos e IA</option>
            <option value="diseno">Diseño</option>
            <option value="negocios">Negocios digitales</option>
          </select>
        </div>

        <div className={`filtros__campo${nivel !== "todos" ? " filtros__campo--activo" : ""}`}>
          <label htmlFor="filtro-nivel">Nivel</label>
          <select
            id="filtro-nivel"
            value={nivel}
            onChange={(evento) => setNivel(evento.target.value as FiltroNivel)}
          >
            <option value="todos">Todos los niveles</option>
            <option value="principiante">Principiante</option>
            <option value="intermedio">Intermedio</option>
            <option value="avanzado">Avanzado</option>
          </select>
        </div>

        <div className={`filtros__campo${duracion !== "cualquiera" ? " filtros__campo--activo" : ""}`}>
          <label htmlFor="filtro-duracion">Duración</label>
          <select
            id="filtro-duracion"
            value={duracion}
            onChange={(evento) => setDuracion(evento.target.value as FiltroDuracion)}
          >
            <option value="cualquiera">Cualquier duración</option>
            <option value="corta">Menos de 10 horas</option>
            <option value="media">10 a 30 horas</option>
            <option value="larga">Más de 30 horas</option>
          </select>
        </div>

        <div className={`filtros__campo${orden !== "recomendados" ? " filtros__campo--activo" : ""}`}>
          <label htmlFor="orden-cursos">Ordenar por</label>
          <select id="orden-cursos" value={orden} onChange={(evento) => setOrden(evento.target.value as Orden)}>
            {(Object.keys(ETIQUETAS_ORDEN) as Orden[]).map((valor) => (
              <option key={valor} value={valor}>{ETIQUETAS_ORDEN[valor]}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="resultados-barra">
        <p
          className={`resultados${esVacio ? " resultados--vacio" : ""}`}
          id="aviso-resultados"
          role="status"
        >
          {textoResultados(cargando, visibles.length, cursos.length)}
        </p>
        {hayFiltros && (
          <Boton variante="secundario" onClick={limpiarFiltros}>Limpiar filtros</Boton>
        )}
      </div>

      <div className="cursos__grilla">
        {cargando
          ? [1, 2, 3, 4].map((posicion) => (
              <div key={posicion} className="curso curso--cargando" aria-hidden="true">
                <span className="curso__esqueleto"></span>
                <span className="curso__esqueleto"></span>
                <span className="curso__esqueleto"></span>
              </div>
            ))
          : visibles.map((curso, posicion) => (
              <ExperienceCard
                key={curso.id}
                item={curso}
                posicion={posicion}
                hrefDetalle={`/explorador-cursos/${curso.id}`}
                esFavorito={esFavorito(curso.id)}
                onAlternarFavorito={alternarFavorito}
              />
            ))}
      </div>
    </main>
  );
}
