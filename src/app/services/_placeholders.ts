// src/app/services/_placeholders.ts
//
// TEMPORARY local stand-ins for the new service layout, used per field when
// the Sanity document has no image yet, so every section stays judgeable.
// Delete once every service document is populated.

import type { ImageItem } from "@/lib/sanity";

/** Three, so the crossfade can be judged before Sanity is filled. */
export const hero: ImageItem[] = [
  { url: "/placeholders/slider-01.svg", width: 1920, height: 1080 },
  { url: "/placeholders/slider-02.svg", width: 1920, height: 1080 },
  { url: "/placeholders/slider-03.svg", width: 1920, height: 1080 },
];

export const feature: ImageItem = {
  url: "/placeholders/slider-02.svg",
  width: 1920,
  height: 1080,
};

/** Same camera, so the slider's divider lines up. */
export const clay: ImageItem = { url: "/placeholders/step-02.svg", width: 1200, height: 900 };
export const final: ImageItem = { url: "/placeholders/step-04.svg", width: 1200, height: 900 };

/** Six, matching The Range. */
export const range: ImageItem[] = [
  { url: "/placeholders/grid-01.svg", width: 1600, height: 1067 },
  { url: "/placeholders/grid-04.svg", width: 1600, height: 900 },
  { url: "/placeholders/grid-05.svg", width: 1400, height: 1050 },
  { url: "/placeholders/grid-07.svg", width: 1600, height: 1067 },
  { url: "/placeholders/grid-02.svg", width: 1200, height: 1200 },
  { url: "/placeholders/grid-09.svg", width: 1600, height: 900 },
];

/** Three, matching the strip. */
export const strip: ImageItem[] = [
  { url: "/placeholders/step-01.svg", width: 1200, height: 900 },
  { url: "/placeholders/step-02.svg", width: 1200, height: 900 },
  { url: "/placeholders/step-03.svg", width: 1200, height: 900 },
];
