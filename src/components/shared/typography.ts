// src/components/shared/typography.ts
//
// The three sizes of the site type scale. Values live in globals.css only;
// these just name the classes so components can import them.

export const HEADING = "heading";
export const BODY = "text-small";
export const SMALL = "text-x-small";

/** Small uppercase marker above a heading, e.g. "01 — THE BRIEF". */
export const LABEL = `${SMALL} uppercase tracking-[0.25em] text-secondary`;
