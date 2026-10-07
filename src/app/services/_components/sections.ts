// src/app/services/_components/sections.ts
//
// The numbered sections of a service page, in order. One list drives both the
// side menu and each section's "01 — The brief" label, so numbering and
// anchors can never disagree. Optional sections a page leaves out are skipped
// and the rest are numbered consecutively.

export const SERVICE_SECTIONS = [
  { id: "brief", label: "The brief" },
  { id: "receive", label: "What you receive" },
  { id: "process", label: "How it is made" },
  { id: "terms", label: "The terms" },
  { id: "ready", label: "If you are not ready" },
  { id: "proof", label: "Proof" },
  { id: "questions", label: "Questions" },
] as const;

export type ServiceSectionId = (typeof SERVICE_SECTIONS)[number]["id"];

/** The sections this page renders, in order; `ready` is optional. */
export function pageSections(hasReady: boolean): ServiceSectionId[] {
  return SERVICE_SECTIONS.map((section) => section.id).filter(
    (id) => id !== "ready" || hasReady
  );
}

/** "01", "02", … from the section's position among the page's sections. */
export function sectionNumber(id: ServiceSectionId, ids: ServiceSectionId[]): string {
  return String(ids.indexOf(id) + 1).padStart(2, "0");
}

export function sectionLabel(id: ServiceSectionId): string {
  return SERVICE_SECTIONS.find((section) => section.id === id)!.label;
}
