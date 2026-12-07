import Link from "next/link";
import { profile } from "@/content/profile";

// Cached at build time, so the year updates whenever the site is redeployed.
async function currentYear() {
  "use cache";
  return new Date().getFullYear();
}

// Laid out like the "Connect" section on alicezhao.work: a big line on the
// left, every way to reach Ion on the right, then the small print.
// `popup`: the same content in the homepage's Contact pop-up (laptop view),
// without the page anchor and "Back to top".
export async function SiteFooter({ popup = false }: { popup?: boolean }) {
  const year = await currentYear();
  const handle = (href: string) => href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  type Way = { label: string; value: string; href: string; external?: boolean; download?: boolean; internal?: boolean };
  const ways: Way[] = [
    { label: "Email", value: profile.email, href: `mailto:${profile.email}` },
    ...profile.links.map((link) => ({ label: link.label, value: handle(link.href), href: link.href, external: true })),
    { label: "CV", value: "Download the PDF", href: profile.cv, download: true },
    { label: "Portfolio", value: "All work on one page", href: "/portfolio", internal: true },
  ];

  return (
    <footer id={popup ? undefined : "contact"} className={popup ? "pt-6 pb-8 sm:pt-8" : "scroll-mt-14 pt-16 pb-8 sm:pt-24"}>
      <div className="grid gap-12 pt-8 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-5">
          <h2 className="text-[14px] font-semibold">Contact</h2>
          <p className="mt-8 text-5xl font-semibold tracking-[-0.035em] sm:text-6xl">Let’s work together.</p>
          <p className="mt-5 max-w-md text-[17px] leading-relaxed text-muted">{profile.availability}</p>
        </div>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-8 self-end sm:grid-cols-3 lg:col-span-6 lg:col-start-7">
          {ways.map((way) => {
            const text = (
              <>
                <span className="block text-[15px] font-semibold">
                  {way.label} <span aria-hidden>{way.internal ? "→" : "↗"}</span>
                </span>
                <span className="mt-1 block truncate text-[13px] text-muted">{way.value}</span>
              </>
            );
            return (
              <li key={way.label} className="min-w-0">
                {way.internal ? (
                  <Link href={way.href} className="group block">
                    {text}
                  </Link>
                ) : (
                  <a
                    href={way.href}
                    className="group block"
                    {...(way.external ? { target: "_blank", rel: "noreferrer" } : {})}
                    {...(way.download ? { download: true } : {})}
                  >
                    {text}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <div className={`flex items-center justify-between text-[12px] text-muted ${popup ? "mt-12" : "mt-20 sm:mt-28"}`}>
        <p>
          © {year} {profile.name}. All rights reserved.
        </p>
        {!popup && (
          <a href="#top" className="link-button">
            Back to top ↑
          </a>
        )}
      </div>
    </footer>
  );
}
