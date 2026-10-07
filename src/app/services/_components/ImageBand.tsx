// src/app/services/_components/ImageBand.tsx
//
// Full-width image band, used for the feature image (one image) and the strip
// (three side by side). Images come from Sanity; there is no caption. z-10 and
// a white background let the band slide over the sticky side menu as it passes.

import Image from "next/image";
import { blurDataURL } from "@/constants";
import type { ImageItem } from "@/lib/sanity";

export default function ImageBand({
  images,
  frame,
}: {
  images: ImageItem[];
  /** Size of each image frame, e.g. "aspect-[4/3]" or "h-[100svh]". */
  frame: string;
}) {
  const columns = images.length > 1 ? "sm:grid-cols-3" : "";

  return (
    <div className="relative z-10 bg-white">
      <div className={`grid grid-cols-1 ${columns}`}>
        {images.map((image, index) => (
          <div key={`${index}-${image.url}`} className={`relative ${frame} bg-subtle`}>
            <Image
              src={image.url}
              alt=""
              fill
              sizes={images.length > 1 ? "(max-width: 640px) 100vw, 33vw" : "100vw"}
              placeholder="blur"
              blurDataURL={blurDataURL}
              className="object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
