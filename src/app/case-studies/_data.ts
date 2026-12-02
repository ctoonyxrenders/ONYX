// src/app/case-studies/_data.ts
//
// The one place both pages load case studies from. Sanity is the source;
// the placeholders in ./_placeholders.ts are used only while Sanity has no
// published case study at all, so they disappear on their own the moment the
// first real one goes live.

import { fetchCaseStudies, fetchCaseStudy, type CaseStudy, type CaseStudyCard } from "@/lib/sanity";
import { serviceLabel } from "./_lib";
import { PLACEHOLDER_CARDS, placeholderStudy } from "./_placeholders";

/** Every case study, in display order. */
export async function getCaseStudies(): Promise<CaseStudyCard[]> {
  const studies = await fetchCaseStudies(serviceLabel);
  return studies.length ? studies : PLACEHOLDER_CARDS;
}

/** One case study, or null for an unknown slug. */
export async function getCaseStudy(slug: string): Promise<CaseStudy | null> {
  const study = await fetchCaseStudy(slug, serviceLabel);
  if (study) return study;
  // Not in Sanity: show a sample only while Sanity has no case studies at all.
  const studies = await fetchCaseStudies(serviceLabel);
  return studies.length ? null : placeholderStudy(slug);
}
