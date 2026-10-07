// src/app/services/_components/HeroSlideshow.tsx
//
// The hero background: up to five images stacked, crossfading to the next
// every INTERVAL. The only client code in the hero; the copy around it stays
// server-rendered. Only the first image is loaded with priority. With a
// single image, or when the visitor prefers reduced motion, it does not
// rotate.

"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { blurDataURL } from "@/constants";
import type { ImageItem } from "@/lib/sanity";

const INTERVAL = 5000;

export default function HeroSlideshow({ images }: { images: ImageItem[] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (images.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(
      () => setActive((index) => (index + 1) % images.length),
      INTERVAL
    );
    return () => window.clearInterval(timer);
  }, [images.length]);

  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10">
      {images.map((image, index) => (
        <Image
          key={`${index}-${image.url}`}
          src={image.url}
          alt=""
          fill
          priority={index === 0}
          sizes="100vw"
          placeholder="blur"
          blurDataURL={blurDataURL}
          className={`object-cover transition-opacity duration-1000 ease-in-out ${
            index === active ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
    </div>
  );
}
