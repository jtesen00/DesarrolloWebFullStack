"use client";

import { useEffect, useState } from "react";
import type { PROXIMOS_INICIOS } from "../datos/cursos";

type Inicio = (typeof PROXIMOS_INICIOS)[number];

interface Unidad {
  nombre: string;
  ms: number;
}

interface Parte extends Unidad {
  valor: number;
}

const UNIDADES: Unidad[] = [
  { nombre: "días", ms: 86_400_000 },
  { nombre: "horas", ms: 3_600_000 },
  { nombre: "min", ms: 60_000 },
  { nombre: "seg", ms: 1_000 },
];

// Reparte los milisegundos restantes en días, horas, minutos y segundos.
function desglosar(restante: number): Parte[] {
  let resto = restante;
  return UNIDADES.map((unidad) => {
    const valor = Math.floor(resto / unidad.ms);
    resto -= valor * unidad.ms;
    return { ...unidad, valor };
  });
}

/* Contador automático hasta el próximo inicio de clases. Se actualiza solo,
   una vez por segundo, con setInterval.
   Semana 12: el servidor dibuja la página en otro instante que el navegador,
   así que la hora no puede formar parte del primer render (React vería dos
   HTML distintos al hidratar). Hasta que el efecto lee la hora, el reloj
   muestra guiones; el espacio es el mismo, así que nada se desplaza. */
interface CuentaRegresivaProps {
  inicios: readonly Inicio[];
}

export default function CuentaRegresiva({ inicios }: CuentaRegresivaProps) {
  const [ahora, setAhora] = useState<number | null>(null);

  const proximo = ahora === null
    ? inicios[0]
    : inicios.find((inicio) => new Date(inicio.fecha).getTime() > ahora);

  useEffect(() => {
    // Primera lectura de la hora, ya en el navegador.
    if (ahora === null) {
      setAhora(Date.now());
      return;
    }
    // Sin fechas futuras no hay nada que contar: no se crea el intervalo.
    if (!proximo) return;

    const intervalo = setInterval(() => setAhora(Date.now()), 1000);

    // Limpieza: al salir de la página (o al cambiar de fecha objetivo) se
    // detiene el intervalo. Sin esto seguiría corriendo para siempre.
    return () => clearInterval(intervalo);
  }, [ahora === null, proximo]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!proximo) {
    return <p className="cuenta__aviso">Pronto anunciaremos nuevas fechas de inicio.</p>;
  }

  const partes = ahora === null ? null : desglosar(new Date(proximo.fecha).getTime() - ahora);

  return (
    <div className="cuenta">
      <p className="cuenta__curso">Próximo inicio: {proximo.curso}</p>
      {/* aria-hidden en los números: un lector de pantalla no debe leer un
          cambio por segundo. La fecha accesible va en el texto de abajo. */}
      <div className="cuenta__reloj" aria-hidden="true">
        {(partes ?? UNIDADES).map((parte) => (
          <span className="cuenta__parte" key={parte.nombre}>
            <span className="cuenta__valor">{"valor" in parte ? String(parte.valor).padStart(2, "0") : "--"}</span>
            <span className="cuenta__unidad">{parte.nombre}</span>
          </span>
        ))}
      </div>
      <p className="cuenta__aviso">
        Empieza el <time dateTime={proximo.fecha}>{proximo.texto}</time>.
      </p>
    </div>
  );
}
