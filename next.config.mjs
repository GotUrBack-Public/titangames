/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Static export -> deploy the generated `out/` folder to Firebase Hosting.
  output: "export",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;