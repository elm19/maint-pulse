import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/protected",
        destination: "/",
        permanent: false,
      },
      {
        source: "/protected/:path*",
        destination: "/:path*",
        permanent: false,
      },
    ]
  },
};

export default nextConfig;
