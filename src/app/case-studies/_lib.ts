// src/app/case-studies/_lib.ts
//
// Small helpers shared by the listing and detail pages. Case study copy and
// images all come from Sanity (lib/sanity.ts); only these labels come from
// navigation.ts, so a renamed service or audience page updates everywhere.

import { navItems, services } from "@/components/shared/nav/navigation";

/** "bim-modeling" -> "BIM Modeling". Unknown slugs fall back to the slug. */
export function serviceLabel(slug: string): string {
  return services.find((service) => service.href === `/services/${slug}`)?.label ?? slug;
}

/** "developers" -> "Real Estate Developers", or null if no such page. */
export function audienceLabel(slug: string): string | null {
  const card = navItems
    .flatMap((item) => (item.menu === "cards" ? item.cards : []))
    .find((item) => item.href === `/who-we-help/${slug}`);
  return card?.label ?? null;
}

/** Shared by every case study's closing band. */
export const CLOSING_ACTIONS = [
  { label: "Request a Proposal", href: "/studio/#scheduleCall" },
  { label: "Book a Call", href: "/studio/#scheduleCall" },
];
export const CLOSING_NOTE =
  "4 quick questions. Scoped proposal with price and timeline within 24 hours.";
