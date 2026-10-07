import { MetadataRoute } from "next";
import { navItems, services } from "@/components/shared/nav/navigation";
import { fetchCaseStudies } from "@/lib/sanity";

const SITE_URL = "https://onyxrenders.com";

/** Fixed public pages that are not driven by navigation.ts. */
const STATIC_PAGES = [
  "/",
  "/studio/",
  "/career/",
  "/gallery/",
  "/case-studies/",
  "/privacy-policy/",
  "/terms-and-conditions/",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Services and Who We Help pages come from navigation.ts, the same list
  // that creates their routes, so the sitemap cannot drift from the site.
  const servicePages = services.map((service) => `${service.href}/`);
  const audiencePages = navItems
    .flatMap((item) => (item.menu === "cards" ? item.cards : []))
    .filter((card) => card.href.startsWith("/who-we-help/"))
    .map((card) => `${card.href}/`);

  // Case studies come from Sanity, so new ones appear without a deploy.
  const caseStudyPages = (await fetchCaseStudies((slug) => slug)).map(
    (study) => `/case-studies/${study.slug}/`
  );

  return [...STATIC_PAGES, ...servicePages, ...audiencePages, ...caseStudyPages].map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date().toISOString(),
    changeFrequency: "weekly",
    priority: path === "/" ? 1.0 : 0.8,
  }));
}
