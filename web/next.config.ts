import type { NextConfig } from "next";

const apiOrigin = (process.env.API_ORIGIN || (process.env.VERCEL ? "https://divine-principle-server.vercel.app" : "")).replace(/\/$/, "");

const nextConfig: NextConfig = {
  async rewrites() {
    if (!apiOrigin) return [];
    return ["auth", "me", "sync"].map((area) => ({
      source: `/api/${area}/:path*`,
      destination: `${apiOrigin}/api/${area}/:path*`
    }));
  }
};

export default nextConfig;
