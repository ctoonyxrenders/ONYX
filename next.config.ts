import type { NextConfig } from "next";
import { SECURITY_HEADERS } from "./src/lib/securityHeaders";

/**
 * Service URLs renamed to match their names. Old links, bookmarks and search
 * results keep working through permanent redirects. Never remove an entry
 * once it has shipped.
 */
const RENAMED_SERVICES: Record<string, string> = {
  "exterior-3d-renderings": "exterior-visualization",
  "interior-3d-visualization": "interior-visualization",
  "real-estate-rendering": "real-estate-visualization",
  "marketing-floor-plans": "3d-marketing-floor-plans",
  "aerial-view-rendering": "aerial-masterplan-visualization",
  "3d-product-visualization": "product-furniture-visualization",
  "permit-drawings": "permit-drawing-sets",
  "floor-plan": "floor-plans-elevations",
  "product-furniture-modeling": "product-furniture-3d-modeling",
  "virtual-tours": "360-virtual-tours",
  "web-configurators": "3d-web-configurators",
  "architectural-animation": "architectural-animation-walkthroughs",
};

const nextConfig: NextConfig = {
  /* config options here */
  trailingSlash: true,
  images: {
    domains: ['cdn.sanity.io', 'res.cloudinary.com'],
  },
  poweredByHeader: false,
  // Phase 7A: baseline security headers on every route (see src/lib/securityHeaders.ts).
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  async redirects() {
    return Object.entries(RENAMED_SERVICES).map(([from, to]) => ({
      source: `/services/${from}`,
      destination: `/services/${to}/`,
      permanent: true,
    }));
  },
};

export default nextConfig;
