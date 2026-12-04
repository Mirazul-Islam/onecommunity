import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["firebase-admin"],
  poweredByHeader: false,
  agentRules: false,
  // Fonts read at runtime by the link-preview image routes (src/lib/og.tsx).
  outputFileTracingIncludes: { "/**": ["./assets/og/*.woff"] },
};

export default nextConfig;
