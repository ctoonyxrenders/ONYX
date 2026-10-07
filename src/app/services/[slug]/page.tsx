// src/app/services/[slug]/page.tsx
//
// The ONLY service route. One dynamic segment renders every service listed
// in navigation.ts — no per-service page file and no duplicated JSX.
//
//   slug in navigation.ts + has content   -> ServicePage (new layout)
//   slug in navigation.ts, no content     -> ServiceBanner "Coming Soon"
//   slug not in navigation.ts             -> 404
//
// Folder layout:
//   _components/  sections of the NEW shared service layout
//   _content/     one copy file per service, grouped like the mega menu:
//                 architecture-design, visualization-cgi, modeling-bim,
//                 immersive-digital
//
// Renamed URLs redirect permanently from their old paths (next.config.ts).

import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { fetchServicePageMedia } from "@/lib/sanity";
import { services } from "@/components/shared/nav/navigation";
import ServiceBanner from "../ServiceBanner";
import ServicePage from "../_components/ServicePage";
import { getServiceContent, getMediaSlug } from "../_content";

/** navigation.ts is the source of truth for which service routes exist. */
const NAV_SERVICES = services
  .filter((service) => service.href.startsWith("/services/"))
  .map((service) => ({
    slug: service.href.replace("/services/", ""),
    label: service.label,
  }));

function getNavService(slug: string) {
  return NAV_SERVICES.find((service) => service.slug === slug) ?? null;
}

export function generateStaticParams() {
  return NAV_SERVICES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  const content = getServiceContent(slug);
  if (content) {
    return {
      title: content.meta.title,
      description: content.meta.description,
    };
  }

  const navService = getNavService(slug);
  return navService ? { title: navService.label } : {};
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const navService = getNavService(slug);
  if (!navService) notFound();

  const content = getServiceContent(slug);

  // Listed in the nav, not yet built on the new layout.
  if (!content) {
    return <ServiceBanner lines={[navService.label.toUpperCase()]} />;
  }

  const media = await fetchServicePageMedia(getMediaSlug(slug));
  return <ServicePage content={content} media={media} />;
}
