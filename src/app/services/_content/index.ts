// src/app/services/_content/index.ts
//
// The service registry — the ONLY place a service is wired to the new layout.
//
// Valid routes come from navigation.ts. A slug listed there but absent here
// renders the Coming Soon banner, so no nav link ever 404s.
//
// To ship a service:
//   1. add its copy file in the matching group folder
//      (architecture-design, visualization-cgi, modeling-bim, immersive-digital)
//   2. add its slug to SERVICE_PAGE_SLUGS in ./slugs.ts and register it below
//   3. create a Sanity "Service Page Media" document with the same slug
// No component is touched at any point.

import type { ServiceContent } from "../_types";
import type { ServicePageSlug } from "./slugs";
import exteriorVisualization from "./visualization-cgi/exterior-visualization";
import interiorVisualization from "./visualization-cgi/interior-visualization";
import realEstateVisualization from "./visualization-cgi/real-estate-visualization";
import marketingFloorPlans3d from "./visualization-cgi/3d-marketing-floor-plans";
import aerialMasterplanVisualization from "./visualization-cgi/aerial-masterplan-visualization";
import productFurnitureVisualization from "./visualization-cgi/product-furniture-visualization";
import architecturalDesign from "./architecture-design/architectural-design";
import conceptDesign from "./architecture-design/concept-design";
import interiorDesign from "./architecture-design/interior-design";
import masterPlanning from "./architecture-design/master-planning";
import renovationRemodeling from "./architecture-design/renovation-remodeling";
import spacePlanning from "./architecture-design/space-planning";
import architecturalAnimationWalkthroughs from "./immersive-digital/architectural-animation-walkthroughs";
import virtualTours360 from "./immersive-digital/360-virtual-tours";
import vrExperiences from "./immersive-digital/vr-experiences";
import webConfigurators3d from "./immersive-digital/3d-web-configurators";
import bimModeling from "./modeling-bim/bim-modeling";
import architectural3dModeling from "./modeling-bim/architectural-3d-modeling";
import cadDrafting from "./modeling-bim/cad-drafting";
import floorPlansElevations from "./modeling-bim/floor-plans-elevations";
import permitDrawingSets from "./modeling-bim/permit-drawing-sets";
import constructionDocumentation from "./modeling-bim/construction-documentation";
import productFurniture3dModeling from "./modeling-bim/product-furniture-3d-modeling";

const SERVICE_CONTENT: Record<ServicePageSlug, ServiceContent> = {
  "exterior-visualization": exteriorVisualization,
  "architectural-design": architecturalDesign,
  "concept-design": conceptDesign,
  "interior-design": interiorDesign,
  "master-planning": masterPlanning,
  "renovation-remodeling": renovationRemodeling,
  "space-planning": spacePlanning,
  "architectural-animation-walkthroughs": architecturalAnimationWalkthroughs,
  "360-virtual-tours": virtualTours360,
  "vr-experiences": vrExperiences,
  "3d-web-configurators": webConfigurators3d,
  "bim-modeling": bimModeling,
  "architectural-3d-modeling": architectural3dModeling,
  "cad-drafting": cadDrafting,
  "floor-plans-elevations": floorPlansElevations,
  "permit-drawing-sets": permitDrawingSets,
  "construction-documentation": constructionDocumentation,
  "product-furniture-3d-modeling": productFurniture3dModeling,
  "interior-visualization": interiorVisualization,
  "real-estate-visualization": realEstateVisualization,
  "3d-marketing-floor-plans": marketingFloorPlans3d,
  "aerial-masterplan-visualization": aerialMasterplanVisualization,
  "product-furniture-visualization": productFurnitureVisualization,
};

/**
 * Sanity documents created before the URL clean-up still use the service's
 * old slug. Only list a service here if its document has not been renamed.
 */
const MEDIA_SLUGS: Partial<Record<ServicePageSlug, string>> = {
  "exterior-visualization": "exterior-3d-renderings",
};

export function getServiceContent(slug: string): ServiceContent | null {
  return SERVICE_CONTENT[slug as ServicePageSlug] ?? null;
}

/** The slug of this service's Sanity media document. */
export function getMediaSlug(slug: ServicePageSlug | string): string {
  return MEDIA_SLUGS[slug as ServicePageSlug] ?? slug;
}
