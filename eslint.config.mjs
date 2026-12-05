import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) });

/* Reglas recomendadas de Next.js: Core Web Vitals y TypeScript. */
const configuracion = [
  { ignores: [".next/**", "node_modules/**", "server/**", "docs/**", "next-env.d.ts"] },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
];

export default configuracion;
