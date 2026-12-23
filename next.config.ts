import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: { root: __dirname },
  experimental: { serverActions: { bodySizeLimit: "6mb" } }, // product photo uploads (5 MB + form)
};

export default nextConfig;
