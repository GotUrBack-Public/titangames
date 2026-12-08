/**
 * Unterpfad, unter dem die Seite liegt.
 * - Eigene Domain (titangames.store): leer → Seite liegt im Hauptverzeichnis
 * - github.io ohne eigene Domain: "/titangames"
 * Im GitHub-Workflow kommt der Wert automatisch aus actions/configure-pages.
 */
const basePath = (process.env.PAGES_BASE_PATH ?? "").replace(/\/$/, "");

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Statischer Export: `npm run build` erzeugt den Ordner `out/`,
  // den GitHub Pages ausliefert.
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
