import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    // Игнорировать ошибки линтера при сборке (ускоряет deploy)
    ignoreDuringBuilds: true,
  },
  reactStrictMode: false,
  // experimental: allow build to skip static prerendering of pages that
  // use dynamic APIs (useSearchParams, cookies, headers) — это предотвращает
  // ошибку "Error occurred prerendering page" при сборке на хостингах.
  // На Render/Vercel это безопасно: страницы всё равно рендерятся на сервере.
};

export default nextConfig;
