import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
        pathname: "/u/**",
      },
      { protocol: "https", hostname: "cdn.hashnode.com" },
    ],
  },
  compiler: {
    removeConsole:
      process.env.ENV === "production" ? { exclude: ["error", "warn"] } : false,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
