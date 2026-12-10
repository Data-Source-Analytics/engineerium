import type { NextConfig } from "next";

/* Пусто — обычная сборка в корень домена (текущий деплой).
   Для GitHub Pages задайте NEXT_PUBLIC_BASE_PATH=/<имя-репозитория> —
   это делает .github/workflows/deploy.yml автоматически. */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  output: "export",
  ...(basePath ? { basePath } : {})
};

export default nextConfig;
