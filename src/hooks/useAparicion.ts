import { useEffect } from "react";

const MOVIMIENTO_REDUCIDO = "(prefers-reduced-motion: reduce)";

/* Hace que los elementos marcados con data-aparece entren con un fundido
   suave al llegar a la ventana. Es una mejora progresiva: el CSS solo los
   oculta cuando este efecto ya los preparó, así que sin JavaScript, sin
   IntersectionObserver o con «reducir movimiento» el contenido se ve siempre.
   Lo usa EfectosDeRuta, que se vuelve a montar en cada página. */
export function useAparicion() {
  useEffect(() => {
    if (!("IntersectionObserver" in window) || window.matchMedia(MOVIMIENTO_REDUCIDO).matches) return;

    const elementos = [...document.querySelectorAll("[data-aparece]:not(.aparece--visible)")];
    const observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (!entrada.isIntersecting) return;
          entrada.target.classList.add("aparece--visible");
          observador.unobserve(entrada.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px" }
    );

    elementos.forEach((elemento) => {
      elemento.classList.add("aparece--preparado");
      observador.observe(elemento);
    });

    return () => observador.disconnect();
  }, []);
}
