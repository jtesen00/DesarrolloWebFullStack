import type { ReactNode } from "react";
import Link from "next/link";

interface CabeceraPaginaProps {
  titulo: string;
  miga?: string;
  children: ReactNode;
}

/* Cabecera de las páginas internas: ruta de migas, <h1> e intro.
   Desde la semana 12 ya no toca document.title: el título de la pestaña lo
   declara cada page.tsx con la Metadata API de Next.js. Sin hooks ni eventos,
   funciona igual como Server Component o dentro de un Client Component. */
export default function CabeceraPagina({ titulo, miga, children }: CabeceraPaginaProps) {
  return (
    <header className="cabecera-pagina">
      <p className="sobretitulo">
        <Link href="/">Inicio</Link> / {miga ?? titulo}
      </p>
      <h1 className="cabecera-pagina__titulo">{titulo}</h1>
      <p className="cabecera-pagina__intro">{children}</p>
    </header>
  );
}
