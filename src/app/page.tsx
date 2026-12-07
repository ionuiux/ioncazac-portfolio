import Image from "next/image";
import type { ReactNode } from "react";
import { ArtworkGallery } from "@/components/artwork-gallery";
import Link from "next/link";
import { CaseStudyCard } from "@/components/case-study-card";
import { HorizontalScroll } from "@/components/horizontal-scroll";
import { LaptopScene } from "@/components/laptop/laptop-scene";
import { ContactLink, ModeOnly, ViewModes, ViewToggle, WorkLink } from "@/components/view-mode";
import { Portrait } from "@/components/portrait";
import { RevealOnScroll } from "@/components/reveal-on-scroll";
import { SiteFooter } from "@/components/site-footer";
import { dribbbleUrl } from "@/content/artworks";
import { caseStudies } from "@/content/case-studies";
import { cv } from "@/content/cv";
import { awards, clients, earlierExperience, experience, profile, testimonials } from "@/content/profile";

const SITE = "https://ioncazac.com";

// Structured data so search engines and AI recruiting tools can read who Ion is.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.title,
  description: profile.intro,
  url: SITE,
  image: `${SITE}/ion.jpg`,
  email: `mailto:${profile.email}`,
  telephone: cv.phone,
  address: { "@type": "PostalAddress", addressLocality: "Chișinău", addressCountry: "MD" },
  sameAs: profile.links.map((link) => link.href),
  knowsAbout: [
    "Product design",
    "UX/UI design",
    "AI product design",
    "AI agents UX",
    "Design systems",
    "Prototyping in code",
    "React",
    "shadcn/ui",
    "User research",
    "Usability testing",
    "B2B SaaS",
    "Dashboards",
    "Figma",
    "Mentoring",
  ],
  award: awards.map((award) => `${award.name}, ${award.detail}`),
  subjectOf: {
    "@type": "DigitalDocument",
    name: `${profile.name} - CV`,
    url: `${SITE}${profile.cv}`,
    encodingFormat: "application/pdf",
  },
};

// The layout follows alicezhao.work: a short line about Ion and the section
// links on top, a big two-tone statement, then sections that each start with a
// small label, with their content in the wider right column on laptops
// (12-column grid: label in 3, content in 9).
export default function Home() {
  return (
    <main className="site-container">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
      />
      <RevealOnScroll />
      <ViewModes contact={<SiteFooter popup />}>

      {/* Top bar. On narrow phones the links wrap onto their own row. */}
      {/* Top bar: stays at the top while the page scrolls, on a white, slightly
          see-through band that runs into the side margins. Always one row (56px
          tall): on phones the tagline hides and the links get closer together. */}
      <header className="sticky top-0 z-50 -mx-[var(--side)] flex h-14 items-center justify-between gap-3 bg-background/90 px-[var(--side)] text-[12.5px] backdrop-blur-md sm:gap-4 sm:text-[14px]">
        <p className="shrink-0 font-medium">
          {profile.name} <span className="hidden text-muted sm:inline">· {profile.tagline}</span>
        </p>
        <nav className="flex min-w-0 items-center gap-x-2.5 overflow-x-auto whitespace-nowrap [scrollbar-width:none] *:text-[12.5px] sm:gap-x-5 sm:*:text-[14px]">
          <WorkLink className="link-button">Work</WorkLink>
          <ModeOnly mode="list">
            <span className="flex gap-x-2.5 *:text-[12.5px] sm:gap-x-5 sm:*:text-[14px]">
              <a href="#experience" className="link-button">
                Experience
              </a>
              <a href="#shots" className="link-button">
                Shots
              </a>
            </span>
          </ModeOnly>
          <ContactLink className="link-button">Contact</ContactLink>
          <a href={profile.cv} download className="link-button">
            CV ↓
          </a>
          <ViewToggle />
        </nav>
      </header>

      <ModeOnly mode="laptop">
      {/* Intro: Ion's photo, the line, a short subtitle and two buttons, centred. */}
      <section className="flex flex-col items-center pt-12 pb-6 text-center sm:pt-16 lg:pt-20">
        <div className="group/photo relative w-fit">
          <Portrait className="size-24 sm:size-28 lg:size-32" />
          <Available />
        </div>
        <h1 className="mt-8 max-w-[20ch] text-[36px] leading-[1.04] font-semibold tracking-[-0.045em] text-balance sm:mt-10 sm:text-[56px] lg:text-[68px]">
          I turn digital products into simple, AI-native ones, <span className="text-neutral-400">and ship them in code.</span>
        </h1>
        <p className="mt-6 max-w-[46ch] text-[16px] leading-relaxed text-pretty text-neutral-600 sm:mt-8 sm:text-[18px]">
          Hi, I’m Ion. 12+ years across B2B and B2C products, most recently at Flovi, Digma, Profit.com, ORB and more.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3 sm:mt-8">
          <a href="#desktop" className="inline-flex h-11 items-center rounded-full bg-[#0071e3] px-6 text-[15px] font-medium text-white transition hover:bg-[#0062c4]">
            Explore case studies
          </a>
          <ContactLink className="inline-flex h-11 items-center rounded-full px-6 text-[15px] font-medium ring-1 ring-line transition hover:bg-subtle">
            Contact me
          </ContactLink>
        </div>
        <p className="mt-6 text-[13px] text-muted">Scroll to explore my desktop ↓</p>
      </section>

      {/* The laptop: its lid opens as the page scrolls, and its screen grows into a desktop
          with the case studies, design shots and CV. */}
      <LaptopScene studies={caseStudies.map((study) => ({ slug: study.slug, client: study.client, title: study.title, logo: `/logos/${study.slug}.svg` }))} />

      </ModeOnly>

      <ModeOnly mode="list">
      {/* Intro: the portrait, then a big statement, black then grey, over a still
          field of dots. Everything on it has a white backing (each line of the
          statement too), so the dots stop around it instead of running under it. */}
      <section className="relative isolate flex flex-col pt-10 pb-8 sm:pt-14 lg:min-h-[calc(100svh-3.5rem)] lg:justify-center lg:pt-8">
        <div aria-hidden className="dot-field pointer-events-none absolute inset-0 -z-10" />
        <div className="group/photo relative w-fit">
          <Portrait />
          <Available side />
        </div>
        <h1 className="mt-8 max-w-[30ch] text-[30px] leading-[1.14] font-semibold tracking-[-0.03em] text-pretty sm:mt-10 sm:text-[42px] sm:leading-[1.12] xl:text-5xl">
          <span className="bg-background [-webkit-box-decoration-break:clone] [box-decoration-break:clone]">
            Hi, I’m Ion, I turn digital products into simple, AI-native ones, and ship them in code.{" "}
            <span className="text-neutral-400">
              12+ years across B2B and B2C products, most recently at Flovi, Digma, Profit.com, ORB and more.
            </span>
          </span>
        </h1>

        {/* Logo strip: three identical copies slide right in a seamless loop (see .logo-marquee in globals.css). */}
        <div className="logo-marquee mt-14 bg-background py-4 lg:mt-16">
          <div className="logo-track">
            {[0, 1, 2].map((copy) => (
              <ul key={copy} aria-hidden={copy > 0 || undefined} className="logo-set">
                {clients.map((client) => (
                  <li key={client.name} className="flex shrink-0 items-center">
                    <Image
                      src={client.logo}
                      alt={client.name}
                      width={client.width}
                      height={client.height}
                      loading="eager"
                      style={{ "--logo-h": `${client.display}px` } as React.CSSProperties}
                      className="h-[calc(var(--logo-h)*0.8)] w-auto object-contain opacity-50 grayscale transition duration-300 hover:opacity-100 hover:grayscale-0 sm:h-[var(--logo-h)]"
                    />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </section>

      {/* Case studies: one row of cards; the page pins here and scrolls them sideways. */}
      <section id="work" className="scroll-mt-14">
        <HorizontalScroll
          count={caseStudies.length}
          head={
            <SectionHead
              compact
              label="Selected work"
              aside={
                <Link href="/portfolio" className="link-button">
                  All work on one page →
                </Link>
              }
            />
          }
        >
          {caseStudies.map((study, i) => (
            <CaseStudyCard key={study.slug} study={study} size="slide" index={i} />
          ))}
        </HorizontalScroll>
      </section>

      {/* Experience: company and dates on the left, what came of it on the right. */}
      <section id="experience" className="scroll-mt-14 pt-8 sm:pt-12">
        <SectionHead label="Experience" />
        <ul className="mt-6 lg:mt-0">
          {experience.map((job) => (
            <Row key={`${job.company}-${job.dates}`} left={<Company name={job.company} dates={job.dates} />}>
              <p className="text-[18px] leading-snug tracking-[-0.01em] sm:text-[21px]">{job.outcome}</p>
              <p className="mt-2 text-[14px] text-muted">
                {job.role} · {job.location}
              </p>
            </Row>
          ))}
        </ul>

        {/* Older roles stay folded away; a click opens them (no JavaScript needed). */}
        <details className="group border-t border-line">
          <summary className="grid cursor-pointer list-none gap-2 py-6 [&::-webkit-details-marker]:hidden lg:grid-cols-12 lg:gap-6">
            <span className="text-[15px] font-semibold lg:col-span-3">Earlier experience</span>
            <span className="flex items-center justify-between text-[15px] text-muted lg:col-span-9">
              2014 – 2020
              <span aria-hidden className="transition-transform group-open:rotate-180">
                ↓
              </span>
            </span>
          </summary>
          <ul className="pb-4">
            {earlierExperience.map((job) => (
              <li key={`${job.company}-${job.dates}`} className="grid gap-1 py-2.5 text-[15px] lg:grid-cols-12 lg:gap-6">
                <span className="lg:col-span-3">{job.company}</span>
                <span className="text-muted lg:col-span-9">
                  {job.role} · {job.dates}
                </span>
              </li>
            ))}
          </ul>
        </details>

        <div className="grid gap-4 border-t border-line pt-6 lg:grid-cols-12 lg:gap-6">
          <p className="text-[15px] font-semibold lg:col-span-3">Awards</p>
          <ul className="flex flex-wrap gap-2 lg:col-span-9">
            {awards.map((award) => (
              <li key={award.name} className="rounded-full bg-subtle px-4 py-2 text-[14px]">
                <span className="font-medium">{award.name}</span> <span className="text-muted">· {award.detail}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Recommendations */}
      <section id="recommendations" className="scroll-mt-14 pt-16 sm:pt-24">
        <SectionHead label="Recommendations" />
        <div className="lg:grid lg:grid-cols-12 lg:gap-6">
          <ul className="grid gap-x-10 gap-y-14 pt-6 sm:grid-cols-2 lg:col-span-9 lg:col-start-4 lg:pt-0">
            {testimonials.map((t) => (
              <li key={t.name}>
                <figure>
                  <div className="flex items-center">
                    <Image src={t.photo} alt="" width={100} height={100} className="size-[44px] rounded-full object-cover" />
                    {/* The white padding cuts a thin gap where the logo overlaps the photo. */}
                    <span className="relative -my-[3px] -ml-2.5 rounded-full bg-white p-[3px]">
                      <Image src={t.logo} alt="" width={100} height={100} className="size-[44px] rounded-full object-cover ring-1 ring-black/5" />
                    </span>
                  </div>
                  <blockquote className="mt-6 text-[19px] leading-[1.35] tracking-[-0.01em] sm:text-[21px]">“{t.quote}”</blockquote>
                  <figcaption className="mt-5 text-[13px] leading-[1.5] text-muted">
                    <a href={profile.recommendationsUrl} target="_blank" rel="noreferrer" className="link-line font-medium text-foreground">
                      {t.name}
                    </a>{" "}
                    · {t.role} {t.company}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Design shots */}
      <section id="shots" className="scroll-mt-14 pt-16 pb-8 sm:pt-24">
        <SectionHead
          label="Design shots"
          aside={
            <a href={dribbbleUrl} target="_blank" rel="noreferrer" className="link-button">
              See all on Dribbble ↗
            </a>
          }
        />
        <div className="mt-6 lg:mt-2">
          <ArtworkGallery />
        </div>
      </section>

      <SiteFooter />
      </ModeOnly>
      </ViewModes>
    </main>
  );
}

// A small green dot on the bottom-right edge of the photo (where the circle's
// edge crosses 45°, 14.6% in from the corner) that opens into a chip saying Ion
// is available while the photo or the dot is hovered. The photo sits at the
// left of the page, so the chip grows to the right. Touch screens can't hover,
// so there it shows open, centred under the photo. The text is always there for
// screen readers.
function Available({ side = false }: { side?: boolean }) {
  return (
    <span className={`absolute bottom-[calc(14.6%-11px)] left-[calc(85.4%-11px)] z-10 flex items-center ${side ? "" : "[@media(hover:none)]:-bottom-3 [@media(hover:none)]:left-1/2 [@media(hover:none)]:-translate-x-1/2"} rounded-full bg-white p-1 shadow-[0_4px_14px_rgba(0,0,0,0.14)] ring-1 ring-black/5`}>
      <span aria-hidden className="size-3.5 shrink-0 rounded-full bg-emerald-500" />
      <span className="max-w-0 overflow-hidden text-[13px] leading-none font-medium whitespace-nowrap opacity-0 transition-[max-width,opacity,padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/photo:max-w-[220px] group-hover/photo:px-2 group-hover/photo:opacity-100 [@media(hover:none)]:max-w-[220px] [@media(hover:none)]:px-2 [@media(hover:none)]:opacity-100">
        Available for new offers
      </span>
    </span>
  );
}

// A section's small label on the left, with an optional note or link on the right.
// `compact` sits it closer to what's above (the case studies, right under the intro).
function SectionHead({ label, aside, compact = false }: { label: string; aside?: ReactNode; compact?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between gap-6 pb-2 lg:pb-8 ${compact ? "pt-2" : "pt-8"}`}>
      <h2 className="text-[14px] font-semibold">{label}</h2>
      {aside && <div className="text-[14px] text-muted">{aside}</div>}
    </div>
  );
}

// One row of a list: details on the left (3 of 12 columns on laptops), content on the right.
function Row({ left, children }: { left: ReactNode; children: ReactNode }) {
  return (
    <li className="grid gap-3 border-t border-line py-7 lg:grid-cols-12 lg:gap-6 lg:py-9">
      <div className="lg:col-span-3">{left}</div>
      <div className="lg:col-span-9">{children}</div>
    </li>
  );
}

function Company({ name, dates }: { name: string; dates: string }) {
  return (
    <>
      <p className="text-[15px] font-semibold">{name}</p>
      <p className="mt-0.5 text-[13px] text-muted tabular-nums">{dates}</p>
    </>
  );
}
