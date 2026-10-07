"use client";
// src/app/case-studies/_components/CaseStudyList.tsx
//
// The search box, the project count and the cards. Search matches the title,
// result, summary, sector and services used. With no search, the first case
// study is shown large; while searching every match uses the standard card.

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { BODY, SMALL } from "@/components/shared/typography";
import type { CaseStudyCard as Card } from "@/lib/sanity";
import CaseStudyCard from "./CaseStudyCard";

function matches(study: Card, query: string): boolean {
  const haystack = [study.title, study.result, study.summary, study.sector, ...study.services]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

export default function CaseStudyList({ studies }: { studies: Card[] }) {
  const [query, setQuery] = useState("");
  const searching = query.trim().length > 0;

  const results = useMemo(
    () => (searching ? studies.filter((study) => matches(study, query)) : studies),
    [studies, query, searching]
  );

  const [featured, ...rest] = searching ? [] : results;
  const grid = searching ? results : rest;

  return (
    <>
      <label className="relative block w-full md:max-w-md mt-8 md:mt-10">
        <span className="sr-only">Search case studies</span>
        <Search
          aria-hidden="true"
          className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by project, sector or service"
          className={`${BODY} w-full bg-white border border-light rounded-full pl-11 pr-4 py-3 outline-none focus:border-brand transition-colors`}
        />
      </label>

      <p
        className={`${SMALL} text-secondary mt-8 md:mt-10 pt-4 border-t border-light`}
        aria-live="polite"
      >
        {results.length} {results.length === 1 ? "project" : "projects"}
      </p>

      {results.length === 0 ? (
        <p className={`${BODY} text-secondary mt-10`}>
          {studies.length === 0
            ? "Case studies are being prepared. Check back soon."
            : "No case study matches that search."}
        </p>
      ) : (
        <div className="mt-8 md:mt-10 flex flex-col gap-14 md:gap-20">
          {featured && <CaseStudyCard study={featured} featured />}
          {grid.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 lg:gap-x-8 gap-y-14 md:gap-y-20">
              {grid.map((study) => (
                <CaseStudyCard key={study.slug} study={study} />
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
