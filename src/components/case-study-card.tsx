import Link from "next/link";
import type { CaseStudy } from "@/content/case-studies";
import { Cover } from "@/components/cover";

// Cards sit two per row from tablet width up. Their images are 600px (large) and
// 500px (small) tall on laptops and up; on smaller screens they keep that same
// shape (8:7 and 11:8) scaled to the width. A "slide" is the large card sized
// for the homepage's sideways row: a set share of the screen's width, with the
// picture a set share of its height, so the whole card fits while it's pinned.
export function CaseStudyCard({
  study,
  size = "small",
  index,
}: {
  study: CaseStudy;
  size?: "large" | "small" | "slide";
  index?: number;
}) {
  if (size === "slide") {
    return (
      <Link href={`/work/${study.slug}`} className="group block w-[84vw] shrink-0 snap-start sm:w-[70vw] lg:w-[58vw]">
        <div className="relative h-[52svh] overflow-hidden bg-subtle sm:h-[56svh] lg:h-[60svh]">
          <Cover study={study} sizes="(min-width: 1024px) 58vw, (min-width: 640px) 70vw, 84vw" priority={index === 0} />
        </div>
        <div className="mt-4 flex items-start justify-between gap-6">
          <p className="text-[15px] leading-snug">
            <span className="font-medium">{study.client}</span>
            <span className="text-muted"> · {study.title}</span>
          </p>
          <span className="hidden shrink-0 items-center gap-1.5 text-[14px] font-medium sm:inline-flex">
            View case study
            <span className="transition-transform group-hover:translate-x-1">→</span>
          </span>
        </div>
      </Link>
    );
  }

  if (size === "large") {
    return (
      <Link href={`/work/${study.slug}`} className="group block" data-reveal>
        <div className="relative aspect-[8/7] overflow-hidden bg-subtle lg:aspect-auto lg:h-[600px]">
          <Cover study={study} sizes="(min-width: 640px) 50vw, 100vw" priority />
        </div>
        <div className="mt-4 flex items-start justify-between gap-6">
          <p className="text-[15px] leading-snug">
            <span className="font-medium">{study.client}</span>
            <span className="text-muted"> · {study.title}</span>
          </p>
          <span className="hidden shrink-0 items-center gap-1.5 text-[14px] font-medium sm:inline-flex">
            View case study
            <span className="transition-transform group-hover:translate-x-1">→</span>
          </span>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/work/${study.slug}`} className="group block" data-reveal>
      <div className="relative aspect-[11/8] overflow-hidden bg-subtle lg:aspect-auto lg:h-[500px]">
        <Cover study={study} sizes="(min-width: 640px) 50vw, 100vw" />
      </div>
      <p className="mt-3 text-[14px]">
        <span className="font-medium">{study.client}</span>
        <span className="text-muted"> · {study.title}</span>
      </p>
    </Link>
  );
}
