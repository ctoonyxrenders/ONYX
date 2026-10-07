// lib/sanity.ts
import { createClient } from "@sanity/client";
import imageUrlBuilder from "@sanity/image-url";
import { PROJECT_ID, DATASET, API_VERSION } from "@/constants/env";

export const client = createClient({
  projectId: PROJECT_ID,
  dataset: DATASET,
  apiVersion: API_VERSION,
  useCdn: false,
  token: process.env.SANITY_API_TOKEN,
  timeout: 30000, // ← ADD THIS (30 seconds instead of 10)
});

export async function getLogos() {
  try {
    const data = await client.fetch(
      `*[_type == "logos"]{
        images[]{
          asset->{
            url
          }
        }
      }`
    );

    return data.flatMap((entry: any) =>
      (entry.images || [])
        .filter((img: any) => img?.asset?.url)
        .map((img: any) => ({
          logo: img.asset.url,
        }))
    );
  } catch (error) {
    console.error('Failed to fetch logos:', error);
    return [];
  }
}

export async function getReviews() {
  try {
    return await client.fetch(
      `*[_type == "clientReview"]{
            name,
            designation,
            rating,
            img,
            logo,
            review,
          }`
    );
  } catch (error) {
    console.error('Failed to fetch reviews:', error);
    return [];
  }
}

export async function getTeamMembers() {
  try {
    return await client.fetch(
      `*[_type == "teamMember"]{
              id,
              name,
              designation,
              image,
              alt
          }`
    );
  } catch (error) {
    console.error('Failed to fetch team members:', error);
    return [];
  }
}

// Optional: define types
interface GalleryImage {
  asset: {
    _ref: string;
    _type: string;
  };
  _type: string;
}

interface GalleryDoc {
  category: string;
  images: GalleryImage[];
}

export async function fetchGalleryData() {
  try {
    return await client.fetch(`*[_type == "gallery"]{
      category,
      images
    }`);
  } catch (error) {
    console.error('Failed to fetch gallery data:', error);
    return [];
  }
}

export async function fetchMapData() {
  const query = `
    *[_type == "mapData" && defined(countryStat)][0]{
      countryStat[]{
        countryName,
        value,
        countryCode
      }
    }
  `;

  try {
    const result = await client.fetch(query);
    return result?.countryStat || [];
  } catch (error) {
    console.error('Error fetching Sanity map data:', error);
    return [];
  }
}

export async function fetchFeedbackVideo() {
  try {
    return await client.fetch(
      `*[_type == "feedbackVideo"]{
        videoUrl
      }`
    );
  } catch (error) {
    console.error('Failed to fetch feedback video:', error);
    return [];
  }
}

const builder = imageUrlBuilder(client);
export function urlFor(source: any) {
  return builder.image(source);
}

// ═══════════════════════════════════════════════════════════════
// Service pages — images only.
// All other copy (headings, FAQs, terms, CTAs) lives in src/app/services/_content.
// Uses the `client` and `urlFor()` defined above — no second client,
// no second image builder.
// ═══════════════════════════════════════════════════════════════

export interface SanityImageRef {
  asset: {
    _ref: string;
    _type: string;
  };
  _type: string;
}

export interface ImageItem {
  url: string;
  width: number;
  height: number;
}

/**
 * Sanity asset refs embed the source dimensions:
 *   image-<assetId>-<width>x<height>-<ext>
 * Reading them here means the frontend knows each image's natural
 * proportions before it loads — no extra request and no layout shift.
 * The masonry work grid depends on this to reserve column space correctly.
 */
const REF_DIMENSIONS = /-(\d+)x(\d+)-[a-z]+$/i;

function toImageItem(
  image: SanityImageRef | null | undefined,
  maxWidth = 1600
): ImageItem | null {
  const ref = image?.asset?._ref;
  if (!ref) return null;

  const dimensions = ref.match(REF_DIMENSIONS);
  if (!dimensions) return null;

  return {
    url: urlFor(image).width(maxWidth).auto('format').url(),
    width: Number(dimensions[1]),
    height: Number(dimensions[2]),
  };
}

function toImageItems(
  images: SanityImageRef[] | null | undefined,
  maxWidth = 1600
): ImageItem[] {
  return (images ?? [])
    .map((image) => toImageItem(image, maxWidth))
    .filter((item): item is ImageItem => item !== null);
}

export interface ServicePageMedia {
  /** Up to five; the hero crossfades between them. */
  hero: ImageItem[];
  feature: ImageItem | null;
  strip: ImageItem[];
  comparison: { clay: ImageItem | null; final: ImageItem | null };
  range: ImageItem[];
  /** Closing band background; null falls back to the Home page image. */
  cta: ImageItem | null;
}

const EMPTY_SERVICE_PAGE_MEDIA: ServicePageMedia = {
  hero: [],
  feature: null,
  strip: [],
  comparison: { clay: null, final: null },
  range: [],
  cta: null,
};

/**
 * Images for one page on the new service layout, matched
 * on slug. Missing fields come back empty, so every section can fall back to
 * its placeholder instead of throwing.
 */
export async function fetchServicePageMedia(slug: string): Promise<ServicePageMedia> {
  try {
    const data = await client.fetch(
      `*[_type == "serviceMedia" && slug.current == $slug][0]{
        heroImages,
        feature,
        strip,
        comparison,
        // Older documents stored range items as { image, title, detail }.
        "range": range[]{ "image": coalesce(image, @) },
        ctaImage
      }`,
      { slug }
    );

    return {
      hero: toImageItems(data?.heroImages, 2560).slice(0, 5),
      feature: toImageItem(data?.feature?.image, 2560),
      strip: toImageItems(data?.strip?.images, 1400).slice(0, 3),
      comparison: {
        clay: toImageItem(data?.comparison?.clay, 1600),
        final: toImageItem(data?.comparison?.final, 1600),
      },
      range: toImageItems((data?.range ?? []).map((item: any) => item?.image), 1200).slice(0, 6),
      cta: toImageItem(data?.ctaImage, 2560),
    };
  } catch (error) {
    console.error(`Error fetching service page media for "${slug}":`, error);
    return EMPTY_SERVICE_PAGE_MEDIA;
  }
}

// ═══════════════════════════════════════════════════════════════
// Case studies — everything comes from Sanity, copy and images alike.
// ═══════════════════════════════════════════════════════════════

export interface CaseStudyImage extends ImageItem {
  alt: string;
}

export interface CaseStudyCaption {
  captionTitle: string | null;
  captionText: string | null;
}

/** Fields shown on the listing page and in "Next case study". */
export interface CaseStudyCard {
  title: string;
  slug: string;
  result: string;
  summary: string | null;
  sector: string;
  highlights: string | null;
  cover: CaseStudyImage | null;
  /** Labels of the services used, e.g. ["BIM Modeling", "Permit Drawing Sets"]. */
  services: string[];
}

export type CaseStudyBlock =
  | {
      type: "textSection";
      key: string;
      label: string | null;
      heading: string;
      lead: string | null;
      paragraphs: string[];
      listStyle: "numbered" | "arrow";
      items: { title: string | null; text: string | null }[];
      stats: { value: string; label: string }[];
    }
  | ({ type: "imageRow"; key: string; images: CaseStudyImage[]; width: "wide" | "column" } & CaseStudyCaption)
  | { type: "quote"; key: string; text: string; attribution: string | null };

export interface CaseStudy extends CaseStudyCard {
  stage: string | null;
  intro: string;
  facts: { label: string; value: string }[];
  hero: ({ image: CaseStudyImage | null } & CaseStudyCaption) | null;
  body: CaseStudyBlock[];
  servicesUsed: {
    heading: string | null;
    lead: string | null;
    items: { slug: string; note: string | null; thumbnail: ImageItem | null }[];
    audience: string | null;
  } | null;
  closingHeading: string | null;
}

function toCaseStudyImage(image: any, maxWidth = 1600): CaseStudyImage | null {
  const item = toImageItem(image, maxWidth);
  return item ? { ...item, alt: image?.alt ?? "" } : null;
}

const CARD_FIELDS = `
  title,
  "slug": slug.current,
  result,
  summary,
  sector,
  highlights,
  cover,
  "services": servicesUsed.items[].service
`;

function toCard(data: any, serviceLabel: (slug: string) => string): CaseStudyCard {
  return {
    title: data.title,
    slug: data.slug,
    result: data.result ?? "",
    summary: data.summary ?? null,
    sector: data.sector ?? "",
    highlights: data.highlights ?? null,
    cover: toCaseStudyImage(data.cover, 1600),
    services: (data.services ?? []).filter(Boolean).map(serviceLabel),
  };
}

/** Every case study, in display order. */
export async function fetchCaseStudies(
  serviceLabel: (slug: string) => string
): Promise<CaseStudyCard[]> {
  try {
    const data = await client.fetch(
      `*[_type == "caseStudy" && defined(slug.current)] | order(order asc, _createdAt asc){${CARD_FIELDS}}`
    );
    return (data ?? []).map((item: any) => toCard(item, serviceLabel));
  } catch (error) {
    console.error("Error fetching case studies:", error);
    return [];
  }
}

/** One case study with its full story, or null if the slug does not exist. */
export async function fetchCaseStudy(
  slug: string,
  serviceLabel: (slug: string) => string
): Promise<CaseStudy | null> {
  try {
    const data = await client.fetch(
      `*[_type == "caseStudy" && slug.current == $slug][0]{
        ${CARD_FIELDS},
        stage,
        intro,
        facts,
        hero,
        body,
        servicesUsed{
          heading,
          lead,
          audience,
          items[]{
            service,
            note,
            "thumbnail": *[_type == "serviceMedia" && slug.current == ^.service][0].heroImages[0]
          }
        },
        closingHeading
      }`,
      { slug }
    );
    if (!data) return null;

    const body: CaseStudyBlock[] = (data.body ?? []).map((block: any): CaseStudyBlock | null => {
      const key = block._key;
      if (block._type === "textSection") {
        return {
          type: "textSection",
          key,
          label: block.label ?? null,
          heading: block.heading ?? "",
          lead: block.lead ?? null,
          paragraphs: block.paragraphs ?? [],
          listStyle: block.listStyle === "arrow" ? "arrow" : "numbered",
          items: (block.items ?? []).map((item: any) => ({ title: item.title ?? null, text: item.text ?? null })),
          stats: block.stats ?? [],
        };
      }
      if (block._type === "imageRow") {
        const images = (block.images ?? [])
          .map((image: any) => toCaseStudyImage(image, 2000))
          .filter(Boolean) as CaseStudyImage[];
        if (!images.length) return null;
        return {
          type: "imageRow",
          key,
          images,
          width: block.width === "column" ? "column" : "wide",
          captionTitle: block.captionTitle ?? null,
          captionText: block.captionText ?? null,
        };
      }
      if (block._type === "quote" && block.text) {
        return { type: "quote", key, text: block.text, attribution: block.attribution ?? null };
      }
      return null;
    }).filter(Boolean);

    return {
      ...toCard(data, serviceLabel),
      stage: data.stage ?? null,
      intro: data.intro ?? "",
      facts: data.facts ?? [],
      hero: data.hero
        ? {
            image: toCaseStudyImage(data.hero.image, 2560),
            captionTitle: data.hero.captionTitle ?? null,
            captionText: data.hero.captionText ?? null,
          }
        : null,
      body,
      servicesUsed: data.servicesUsed
        ? {
            heading: data.servicesUsed.heading ?? null,
            lead: data.servicesUsed.lead ?? null,
            audience: data.servicesUsed.audience ?? null,
            items: (data.servicesUsed.items ?? [])
              .filter((item: any) => item?.service)
              .map((item: any) => ({
                slug: item.service,
                note: item.note ?? null,
                thumbnail: toImageItem(item.thumbnail, 200),
              })),
          }
        : null,
      closingHeading: data.closingHeading ?? null,
    };
  } catch (error) {
    console.error(`Error fetching case study "${slug}":`, error);
    return null;
  }
}
