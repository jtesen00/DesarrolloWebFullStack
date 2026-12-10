import { defineConfig } from "vitest/config";

/* Pruebas unitarias de la lógica pura (filtros, asesor, store, validación de
   eventos). Corren en Node, sin navegador: npm test. */
export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    setupFiles: ["./vitest.setup.ts"],
  },
});
