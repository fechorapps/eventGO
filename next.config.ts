import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  async rewrites() {
    return {
      // Solo se aplica cuando ninguna otra ruta coincide (/admin, /api,
      // /uploads y los archivos estáticos siguen igual), así que
      // `dominio.com/regina` muestra la invitación `/e/regina`.
      fallback: [
        { source: "/:slug([a-z0-9-]+)", destination: "/e/:slug" },
      ],
    };
  },
};

export default nextConfig;
