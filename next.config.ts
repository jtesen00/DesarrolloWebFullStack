import type { NextConfig } from "next";

/* Configuración de Next.js (semana 12). La aplicación no necesita opciones
   especiales: rutas, layouts y metadata salen de la estructura de src/app.
   reactStrictMode mantiene la doble ejecución de efectos en desarrollo que ya
   usaba main.jsx con <StrictMode>. */
const nextConfig: NextConfig = {
  reactStrictMode: true,
};

export default nextConfig;
