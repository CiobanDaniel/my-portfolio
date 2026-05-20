import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allows your local VM / second device (192.168.56.x) to connect to
  // the Next.js dev server's HMR websocket without being blocked.
  // Safe to remove in production — this only affects `next dev`.
  allowedDevOrigins: ["192.168.56.1"],
};

export default nextConfig;
