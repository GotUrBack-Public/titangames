/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Statischer Export: `npm run build` erzeugt den Ordner `out/`,
  // den GitHub Pages unter titangames.store ausliefert.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
