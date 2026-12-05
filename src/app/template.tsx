import type { ReactNode } from "react";
import EfectosDeRuta from "../componentes/EfectosDeRuta";

/* A diferencia de layout.tsx, que se conserva entre páginas, template.tsx se
   vuelve a crear en cada navegación. Reemplaza al <div key={pathname}> del
   antiguo Layout.jsx: así la animación de entrada (.pagina-animada) se repite
   en cada página y EfectosDeRuta corre una vez por ruta. */
export default function Plantilla({ children }: { children: ReactNode }) {
  return (
    <div className="pagina-animada">
      {children}
      <EfectosDeRuta />
    </div>
  );
}
