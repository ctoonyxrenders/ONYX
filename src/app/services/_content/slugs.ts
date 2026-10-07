// src/app/services/_content/slugs.ts
//
// Services already built on the new layout. Kept apart from the content
// registry so client code (the site header) can read it without pulling every
// service's copy into the browser bundle. The registry in ./index.ts is typed
// against this list, so the two cannot drift: TypeScript fails if a slug here
// has no content, or content exists for a slug not listed here.

export const SERVICE_PAGE_SLUGS = [
  "exterior-visualization",
  "architectural-design",
  "concept-design",
  "interior-design",
  "master-planning",
  "renovation-remodeling",
  "space-planning",
  "architectural-animation-walkthroughs",
  "360-virtual-tours",
  "vr-experiences",
  "3d-web-configurators",
  "bim-modeling",
  "architectural-3d-modeling",
  "cad-drafting",
  "floor-plans-elevations",
  "permit-drawing-sets",
  "construction-documentation",
  "product-furniture-3d-modeling",
  "interior-visualization",
  "real-estate-visualization",
  "3d-marketing-floor-plans",
  "aerial-masterplan-visualization",
  "product-furniture-visualization",
] as const;

export type ServicePageSlug = (typeof SERVICE_PAGE_SLUGS)[number];
