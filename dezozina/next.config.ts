import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // The brand mark, footer logo, and social icons are SVGs served via next/image.
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
};

export default nextConfig;
