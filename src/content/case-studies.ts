// Your case studies. Each one becomes a page at ioncazac.com/work/<slug>.
// The order here is the order on the homepage; the first two are shown large.
//
// Images go in the /public/work/<slug>/ folder and are referenced like
// "/work/digma/cover.jpg". Leave `src` out and a grey placeholder is shown.

export type CaseImage = {
  src?: string;
  alt: string;
  caption?: string;
  // Pixel size of the image file, needed for framed images.
  width?: number;
  height?: number;
  // "browser" shows a full screen in a browser window,
  // "card" shows a cropped detail floating on a tinted panel,
  // "plain" shows a finished mockup as it is, uncropped,
  // "float" shows a transparent mockup directly on a tinted panel,
  // "phones" shows the `screens` side by side in iPhone frames.
  frame?: "browser" | "card" | "plain" | "float" | "phones";
  screens?: Screen[];
  // Card only: values above 1 enlarge the detail and let it run off the right edge.
  zoom?: number;
  // Take the full width instead of half when a section has several images.
  wide?: boolean;
};

export type Screen = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type CaseSection = {
  heading: string;
  body: string[];
  images?: CaseImage[];
  metrics?: { value: string; label: string }[];
  // Research findings, shown as numbered cards. A `label` replaces the number.
  insights?: { title: string; body: string; label?: string }[];
  // Problem-solving: each problem paired with what was done about it.
  decisions?: { problem: string; solution: string }[];
};

// A picture in a story block. Leave `src` out and the page shows a placeholder
// saying what should go there (`alt`) and the size it should be (`ask`).
export type StoryImage = {
  src?: string;
  alt: string;
  ask?: string;
  // "screen": a full screen (shown in a browser window where it fits);
  // "card": a cropped detail, shown whole on a tinted panel;
  // "photo": a photo that fills its box edge to edge;
  // "illustration": shown whole on the tinted panel, without a shadow.
  kind?: "screen" | "card" | "photo" | "illustration";
  // Photos only: which part stays visible when cropped, e.g. "52% 50%".
  position?: string;
};

// The case study's seven chapters, in the order a walk-through follows; the
// page shows them as numbered headers and a sticky navigation with progress.
export const chapters = [
  { key: "overview", short: "Overview", title: "Company and product overview" },
  { key: "users", short: "Users", title: "User personas and flows" },
  { key: "problem", short: "Problem", title: "Problem definition" },
  { key: "discovery", short: "Discovery", title: "Process and discovery" },
  { key: "solution", short: "Solution", title: "Solution and implementation" },
  { key: "metrics", short: "Metrics", title: "Measurement and metrics" },
  { key: "learnings", short: "Learnings", title: "Learnings and key takeaways" },
] as const;
export type Chapter = 1 | 2 | 3 | 4 | 5 | 6 | 7;

// The bold, scroll-animated case study layout (src/components/story/). A case
// study with a `story` uses it instead of the `sections` layout. Text wrapped
// in *stars* is shown in the accent colour. Blocks are shown chapter by chapter
// (see `chapterOf` in story.tsx for which chapter each kind of block falls in);
// a block's own `chapter` overrides that, and within a chapter they keep their
// order here.
export type StoryBlock = (
  // A giant logo (or word) that the page zooms into, through a hole in it:
  // `hole` is a point inside the hole, in the logo's own units (its viewBox), or
  // for a word, `through` is the place of the letter to fly through.
  | {
      type: "hero";
      line: string;
      logo?: {
        src: string;
        width: number;
        height: number;
        hole: [number, number];
        // An animation of the logo being drawn, played once before the zoom.
        // Its frame's place and size are in the logo's units; its last frame
        // must match the logo exactly, as the logo takes over when it ends.
        intro?: { src: string; x: number; y: number; width: number; height: number; duration: number };
      };
      word?: string;
      through?: number;
    }
  // The title, summary and project facts.
  | { type: "intro" }
  // What the company does, what it solves, its market, product, business model
  // and industry, as a fact sheet (chapter 1).
  | { type: "overview"; label: string; heading: string; text: string; items: { title: string; text: string }[] }
  // The people the product is for and what each one wants; `text` names the key
  // flows and the end goal (chapter 2).
  | { type: "personas"; label: string; heading: string; text: string; items: { name: string; who: string; goal: string }[] }
  // My role: `role` is what I owned; `team`, if given, what the wider team did
  // (chapter 3, with the problem).
  | { type: "role"; role: string[]; team?: string[] }
  // What was tracked and how success was measured, as a fact sheet (chapter 6).
  | { type: "measurement"; label: string; heading: string; text: string; items: { title: string; text: string }[] }
  // A flow shown step by step in one pinned browser window (or phone), with a
  // timer counting to `seconds`; without it, a step count ("02 / 03").
  // `sticker` sits by the heading; `done` pops onto the window at the last step.
  | {
      type: "flow";
      label: string;
      heading: string;
      seconds?: number;
      steps: { title: string; text: string; image: StoryImage }[];
      sticker?: string;
      done?: string;
      device?: "browser" | "phone";
    }
  // A two-line headline over one wide photo, two photos, or three (one big, two small).
  | { type: "photos"; heading: string; accent: string; images: StoryImage[]; sticker?: string }
  // A big statement that lights up word by word as it scrolls past, with how
  // the problem was found and why it mattered to users underneath.
  | { type: "statement"; label: string; text: string; found?: string; mattered?: string }
  // Three or four "before" screens that slide together into one "after" screen.
  | { type: "merge"; label: string; heading: [string, string]; text: string; before: StoryImage[]; after: StoryImage }
  // Numbered findings in a grid; `change` is what each one changed in the design.
  | { type: "findings"; label: string; heading: string; text: string; items: { title: string; text: string; change?: string }[] }
  // Cards in a row that scrolls sideways. Cards without an image get a
  // brand-colour panel with their number and label instead.
  | { type: "carousel"; label: string; heading: string; text: string; items: { label: string; title: string; text: string; image?: StoryImage }[] }
  // Each problem, what was explored (if known), what was chosen and why, and a
  // picture of the result. The block's own `explored` is what was explored for
  // the whole project, shown beside the heading.
  | {
      type: "fixes";
      label: string;
      heading: string;
      explored?: string;
      items: { problem: string; explored?: string; solution: string; why?: string; image: StoryImage }[];
    }
  // Handoff: each state or edge case and what happens in it, as a spec sheet,
  // with an optional wide picture of the documentation under it.
  | {
      type: "specs";
      label: string;
      heading: string;
      text: string;
      items: { title: string; text: string }[];
      image?: { src: string; alt: string; width: number; height: number };
    }
  // Screens of the product behind tabs (in a browser window when they are
  // `screen`s, or in a phone with `device: "phone"`).
  | {
      type: "tabs";
      label: string;
      heading: string;
      items: { label: string; text: string; image: StoryImage }[];
      device?: "browser" | "phone";
    }
  // Research methods in two columns: qualitative (why) and quantitative (how
  // many, how often).
  | {
      type: "methods";
      label: string;
      heading: string;
      text: string;
      qualitative: { title: string; text: string }[];
      quantitative: { title: string; text: string }[];
    }
  // How we knew a change caused the result: one card per test, from the
  // hypothesis to the decision.
  | {
      type: "experiments";
      label: string;
      heading: string;
      text: string;
      items: { title: string; hypothesis: string; test: string; metric: string; guardrail?: string; decision: string }[];
    }
  // Moments of delight: details that make the product feel good to use, each
  // with a picture.
  | { type: "delight"; label: string; heading: string; text: string; items: { title: string; text: string; image: StoryImage }[] }
  // How the design got there, round by round: what was tried, what was
  // learned, what changed.
  | {
      type: "iterations";
      label: string;
      heading: string;
      text: string;
      rounds: { title: string; tried: string; learned: string; changed: string }[];
    }
  // Big numbers that count up, on a dark panel.
  | { type: "results"; label: string; numbers: { value: string; label: string }[]; text: string; images?: StoryImage[]; sticker?: string }
  // `image` is a big photo beside the quote; `photo` a small round one by the name.
  | { type: "quote"; quote: string; name: string; role: string; photo?: string; image?: StoryImage; link?: string; placeholder?: boolean }
  | { type: "gallery"; label: string; heading: string; images: StoryImage[]; columns?: 2 | 3 }
  | { type: "text"; label: string; heading: string; body: string[] }
) & { chapter?: Chapter };

export type CaseStudy = {
  slug: string;
  client: string;
  title: string;
  category: string;
  year: string;
  summary: string;
  // The story in three lines, shown at the top of the case study.
  overview?: { problem: string; insight: string; impact: string };
  // Three headline numbers, shown as a strip right under the title.
  results?: { value: string; label: string }[];
  role: string;
  timeline: string;
  team: string;
  platform: string;
  // Two colours for the cover background and the tinted image panels.
  accent: [string, string];
  // Story layout only: a third brand colour for the big numbers on the dark panel.
  highlight?: string;
  // Either a single cover image, or up to three screens arranged as a mockup.
  cover?: string;
  // Which part of the cover image stays visible when it is cropped, e.g. "65% center".
  coverPosition?: string;
  // For a cover wider than its frame: show its full width, centred vertically,
  // and fade its bottom edge into `background` (the image's own background
  // colour) instead of cropping the sides. Needs the image's size.
  coverFullWidth?: { width: number; height: number; background: string };
  mockup?: { main: Screen; left?: Screen; right?: Screen; device?: "browser" | "phone" };
  sections?: CaseSection[];
  story?: StoryBlock[];
  // Story layout only: a small, faint note at the very end (ownership, use).
  disclaimer?: string;
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "flovi",
    client: "Flovi",
    title: "One customer portal for One Flovi company",
    category: "Mobility · B2B SaaS · AI-assisted design",
    year: "2025",
    summary:
      "I redesigned Flovi’s customer portal and brought four markets onto one version of it. AI was part of every step: reading usage data, running interviews, building prototypes and testing them. Flovi got 30% more customers, and booking a transfer now takes about 20 seconds, 20% faster than before.",
    role: "AI-Native Product Designer",
    timeline: "Apr 2025 – Oct 2026",
    team: "Product, engineering, 4 markets",
    platform: "Web app",
    // Flovi's brand colours: Midnight, Sky and Mint (brand guidelines v1.0).
    accent: ["#1d1a58", "#3f39b9"],
    highlight: "#37db88",
    cover: "/work/flovi/cover.jpg",
    coverPosition: "60% 0%",
    disclaimer:
      "All numbers, screenshots and brand materials in this case study are the property of Flovi (flovi.io). This case study is for demonstration only, and all trademarks used belong to Flovi.",
    // The bold scroll-animated layout. Every `src`-less image is a placeholder
    // that says what should go there.
    story: [
      {
        type: "hero",
        // The zoom flies through the middle of the "o" in the Flovi logo.
        logo: {
          src: "/work/flovi/logo.svg",
          width: 443.38,
          height: 156.66,
          // The middle of the "o"'s hole.
          hole: [216.02, 95.47],
          // Flovi's own logo animation, cropped from 1920×1080. Measured on its
          // last frame (the logo's straight edges, to a tenth of a pixel): 1.8818 px
          // per logo unit across and 1.8077 down, as the animation draws the logo
          // about 4% wider. Fitted this way (then nudged a quarter pixel after
          // comparing both in the browser), its last frame covers the logo exactly.
          intro: { src: "/work/flovi/logo-intro.gif", x: -12.0, y: -12.34, width: 463.38, height: 305.35, duration: 2280 },
        },
        line: "One customer portal for One Flovi company",
      },
      { type: "intro" },
      {
        type: "overview",
        label: "Company and product",
        heading: "Flovi moves cars *for rental and fleet companies.*",
        text: "A driver picks up a car in one place and delivers it to another. Customers book and track these transfers in the Flovi portal, the product this case study is about.",
        items: [
          { title: "What it solves", text: "Getting cars between offices, airports and customers, without the customer's own staff driving them." },
          { title: "Company", text: "Up to 200 people across several markets, aiming to be the leading vehicle and fleet relocation solution in Europe." },
          { title: "Market", text: "Rental, fleet and service companies in Finland, Sweden, Spain and Poland, each with its own version of the portal before this project." },
          { title: "Product", text: "A customer portal on the web to book, follow and pay for transfers, and a driver app for the people moving the cars." },
          { title: "Business model", text: "B2B: business customers book transfers, and their finance teams pay per billing cycle." },
          { title: "Industry", text: "Mobility and B2B SaaS." },
        ],
      },
      {
        type: "personas",
        label: "Who it's for",
        heading: "Three people, *one portal.*",
        text: "The key flow is booking a transfer and following it to delivery. The end goal: the car is where it's needed, on time, with no surprise on the invoice.",
        items: [
          { name: "The booker", who: "Staff at a rental or fleet company who book transfers all the time, often the same routes and offices.", goal: "Book in seconds, without typing what Flovi already knows." },
          { name: "The fleet manager", who: "Responsible for the cars moving between their offices.", goal: "See at a glance how many cars are moving, where they are and what it will cost." },
          { name: "The finance team", who: "Pays Flovi at the end of every billing cycle.", goal: "See the total grow during the cycle, so they can plan for it." },
        ],
      },
      {
        type: "flow",
        label: "Key flow",
        heading: "Book a transfer in *20 seconds.*",
        seconds: 20,
        sticker: "/work/flovi/signs/lets-go.svg",
        done: "/work/flovi/signs/all-set.svg",
        steps: [
          {
            title: "Pick the route",
            text: "Choose where the car starts and where it goes. Offices, with their addresses and opening hours, are already in Flovi, so nobody types them.",
            image: { src: "/work/flovi/office-card.webp", alt: "Office card with today’s opening hours and the office manager", kind: "card" },
          },
          {
            title: "Set the time",
            text: "Pickup and drop-off times are filled in from office hours. Change them only when you need to.",
            image: { src: "/work/flovi/schedule.png", alt: "Schedule: delivery date and time slots, with when the car should depart", kind: "card" },
          },
          {
            title: "Add the details",
            text: "The car, the contact person and the cost center, one question at a time. Details that past bookings already tell us are filled in for you.",
            image: { src: "/work/flovi/reservation-details.png", alt: "Reservation details: who created it, when, the type, cost center and gig ID", kind: "card" },
          },
          {
            title: "Check and book",
            text: "A live summary next to the form shows the route, time and price before you book. One click, and it’s booked.",
            image: { src: "/work/flovi/booked.webp", alt: "Flovi illustration of a booking confirmed: “Kiitos, varaus onnistui” (Thanks, your booking is confirmed)", kind: "illustration" },
          },
          {
            title: "Follow it live",
            text: "The transfer shows up on the live map right away, with its status, route and price.",
            image: { src: "/work/flovi/dashboard.webp", alt: "Flovi home with the live map, status filters and latest reservations", kind: "screen" },
          },
        ],
      },
      {
        type: "photos",
        chapter: 1,
        heading: "Flovi moves cars.",
        accent: "Customers book every move in one portal.",
        sticker: "/work/flovi/signs/ride-along.svg",
        images: [
          { src: "/work/flovi/driver.jpg", alt: "A Flovi driver in a Flovi jacket and hat at the open door of a car", kind: "photo" },
          { src: "/work/flovi/cover.jpg", alt: "A Flovi driver showing the app on his phone", kind: "photo" },
          { src: "/work/flovi/handover.jpg", alt: "A Flovi driver opening the door of a car at the airport", kind: "photo", position: "30% 50%" },
        ],
      },
      {
        type: "statement",
        label: "The problem",
        text: "Each of Flovi’s four markets had *its own portal.* Booking was *slow,* every feature was *built four times,* and nobody had a clear picture of how customers really used it.",
        found:
          "I put all four portals side by side and mapped every step of booking. Then I used AI to read the usage data, support questions and interview notes from every market.",
        mattered:
          "Booking a transfer, the thing customers do most, took too long. Customers called to ask where their car was, and finance teams only saw their costs when the invoice arrived.",
      },
      {
        type: "text",
        chapter: 3,
        label: "The brief",
        heading: "One portal, *built to scale.*",
        body: [
          "We owned the initiative to unify the customer portal across all of Flovi's markets.",
          "That meant delivering a scalable, AI-centric design system with its own repository, used by every developer across platforms. It let each country scale the product on its own while staying on the shared design system.",
        ],
      },
      {
        type: "role",
        role: [
          "I led the design of the customer portal and made AI part of how we worked, from research to release. I used it to analyse usage data and metrics, run and summarise customer interviews, build prototypes in code and test them.",
          "Besides designing the process itself, with user research, interviews, testing and design reviews, I audited the old portals, defined one structure for all markets and designed the main flows.",
          "I also delivered the design system as a code repository, built on shadcn, that the engineers build from, and merged design decisions into production myself.",
        ],
        team: [
          "I set the priorities together with the product owner. Engineering built the portal from the design system, and the teams in all four markets brought their customers, local rules and feedback into every round.",
        ],
      },
      {
        type: "specs",
        chapter: 3,
        label: "How I defined the problem",
        heading: "From signals *to a problem we could measure.*",
        text: "I didn't start from a solution. I put what customers told us next to what the data showed, and only called something a problem when both pointed the same way.",
        items: [
          { title: "What customers said", text: "In interviews before the project, bookers said they typed the same offices and times again and again, fleet managers called to ask where their cars were, and finance teams were surprised by their invoices." },
          { title: "What the data showed", text: "Mixpanel funnels and Hotjar sessions showed where booking slowed down and where people dropped off. Support questions grouped by topic put “where is my car?” at the top." },
          { title: "The problem", text: "Booking a transfer, the task customers do most, takes too long, and customers can't see where their car is or what they will pay." },
          { title: "Success metrics", text: "Time to book and completed bookings, measured the same way in all four markets." },
          { title: "Guardrails", text: "Edited or cancelled bookings and support contacts about bookings, so a faster form couldn't hide more mistakes." },
        ],
      },
      {
        type: "merge",
        label: "The biggest decision",
        heading: ["Four portals.", "One product."],
        text: "Instead of fixing each market separately, we rebuilt the portal on one base. Every market uses the same components and patterns, and local details like currency, VAT and office rules come from the content, not from custom screens.",
        before: [
          { src: "/work/flovi/old-reservations.webp", alt: "Old portal: the reservations list, with status tabs and a paged table", kind: "screen" },
          { src: "/work/flovi/old-new-reservation.webp", alt: "Old portal: the New Reservation form, with location, schedule, contact and cost estimate", kind: "screen" },
          { src: "/work/flovi/old-pipeline.webp", alt: "Old portal: a reservation’s pipeline in a side panel", kind: "screen" },
        ],
        after: { src: "/work/flovi/dashboard.webp", alt: "The new Flovi portal home, the same in every market", kind: "screen" },
      },
      {
        type: "findings",
        label: "Research and testing",
        heading: "What the data showed, *and what it changed.*",
        text: "Before designing anything, I put all four portals side by side and mapped every step of booking in each one. Then I used AI to go through everything else: the usage data, the questions customers asked support and operations, the interview notes, and how finance teams handled invoices at the end of each billing cycle. AI found the patterns, and I checked them with the teams on the ground.",
        items: [
          {
            title: "Four portals, one job",
            text: "AI compared usage in all four markets and found the same few tasks, in the same order, everywhere. Only a few differences really mattered: currency, VAT, office rules and opening hours.",
            change: "One portal and one set of components for every market. The differences became content and settings.",
          },
          {
            title: "Customers typed what we already knew",
            text: "Analysing past bookings showed that most fields were filled in with the same details every time, like office addresses and opening hours. Flovi already had all of it.",
            change: "The booking form fills in addresses and times from what Flovi already knows.",
          },
          {
            title: "“Where is my car?”",
            text: "When AI grouped the support questions by topic, the biggest group was people asking where their transfer was. We had that information, the portal just didn’t show it.",
            change: "A live map on the home page, and a driver card with the route and arrival time.",
          },
          {
            title: "Finance didn’t like surprises",
            text: "Usage data and interviews showed that finance teams only looked at costs when the invoice arrived. They wanted to see the total grow during the cycle so they could plan for it.",
            change: "The current billing cycle, with an estimated total, is always one click away.",
          },
        ],
      },
      {
        type: "specs",
        chapter: 4,
        label: "Research timeline",
        heading: "Customers in the loop, *before, during and after.*",
        text: "I interviewed existing customers across the whole timeline: six months before implementation, during it, and six months after. Talking to them all the way through showed how their needs and sentiment changed over time.",
        items: [
          { title: "Six months before", text: "Interviews with existing customers about how they booked, tracked and paid for transfers, and what got in their way." },
          { title: "During implementation", text: "Interviews and usability tests in the same sessions, on working prototypes of each flow." },
          { title: "Six months after", text: "Interviews again, to see how needs and sentiment had changed with the new portal." },
          { title: "After every release", text: "Session-by-session user data, to find bottlenecks, unhappy paths, drop-off points and steps where people spent too long." },
          { title: "Tools", text: "Hotjar and Mixpanel for tracking and analytics, with a specific focus on P5 and P10 users." },
        ],
      },
      {
        type: "methods",
        label: "Research methods",
        heading: "Why people struggle, *and how many of them.*",
        text: "Qualitative research told us why customers struggled. Quantitative research told us how many of them and how often. Every decision needed both, and AI only helped me read and summarise what real customers said and did.",
        qualitative: [
          { title: "Interviews", text: "With existing customers in every market, six months before, during and six months after the implementation." },
          { title: "Moderated usability tests", text: "Customers booked, tracked and checked costs on coded prototypes while I watched where they hesitated, then the same tasks again on the next version." },
          { title: "Operations and support teams", text: "Sessions with the people who answered customers every day, to hear the problems the data couldn't explain." },
        ],
        quantitative: [
          { title: "Product analytics", text: "Mixpanel funnels and Hotjar recordings after every release: drop-off points, unhappy paths and steps where people spent too long." },
          { title: "Surveys and questionnaires", text: "Short surveys with customers on how easy booking, tracking and billing felt, before and after launch." },
          { title: "A/B tests", text: "The old and the new version of a flow, shown to split groups of customers and compared on one metric." },
          { title: "Staged rollout", text: "The new portal went live market by market, so markets still on the old portal were a comparison for the ones that had switched." },
        ],
      },
      {
        type: "carousel",
        label: "AI in my process",
        heading: "AI at *every step.*",
        text: "I used AI as a research and prototyping partner at every stage. It did the heavy reading and building, so I could spend my time on the decisions. I checked everything it found against the raw data and with the people in each market before we acted on it.",
        items: [
          {
            label: "Analytics",
            title: "Finding usage patterns",
            text: "I gave Claude anonymised booking and usage data from all four markets and asked it to find patterns: when customers book, which routes repeat, which pages they open first and what they check before calling support.",
          },
          {
            label: "Metrics",
            title: "One set of numbers for every market",
            text: "AI helped me define and track the metrics that mattered: time to book, completed bookings, “where is my car?” questions and how often finance teams checked costs. All four markets were measured the same way.",
          },
          {
            label: "Interviews",
            title: "Interviews in every market",
            text: "I interviewed customers and operations teams in each market. AI transcribed the calls, translated the ones in local languages and pulled out the themes that came up across all of them.",
          },
          {
            label: "Testing",
            title: "Real prototypes, tested fast",
            text: "I built working prototypes in code with Codex, Claude Code and our shadcn components, so customers tested something that felt real. AI summarised every session and tagged each problem by flow and market.",
          },
          {
            label: "Delivery",
            title: "From design to production",
            text: "I delivered the design system as a code repository and merged design decisions into production myself, with the help of Codex and Claude Code. What customers tested is what they got.",
          },
        ],
      },
      {
        type: "iterations",
        chapter: 4,
        label: "Iteration",
        heading: "Three rounds, *tested with customers.*",
        text: "I didn't hand over a finished design. Each idea went to customers as a working prototype, and what they did decided the next round.",
        rounds: [
          {
            title: "Fix each market, or merge them?",
            tried: "Fixing each market's portal on its own, next to one portal for all four markets.",
            learned: "Customers in every market did the same few tasks, in the same order. Only currency, VAT, office rules and opening hours differed.",
            changed: "One portal on a shared design system, with the market differences in content and settings.",
          },
          {
            title: "How should customers see their transfers?",
            tried: "With the help of AI, I turned the usage patterns into charts, tables, timelines, maps and simple counts, and built the strongest ideas as working prototypes with realistic data.",
            learned: "In tests with customers in each market, the simplest version worked best. The first thing they wanted to know was where their car was.",
            changed: "A live map with status counts and the latest reservations became the home page.",
          },
          {
            title: "A faster booking form",
            tried: "A form that asks one thing at a time and fills in what past bookings already tell us, built as a coded prototype. We compared how long each step took, then ran it against the old form in an A/B test.",
            learned: "Past bookings had the same details in most fields every time, so customers shouldn't have to type them.",
            changed: "The new form shipped to everyone. Booking takes about 20 seconds, 20% faster than before.",
          },
        ],
      },
      {
        type: "fixes",
        label: "Key decisions",
        heading: "Five problems. *Five decisions.*",
        items: [
          {
            problem: "Four versions of the portal, and every feature built four times.",
            explored: "Fixing each market’s portal on its own.",
            solution: "One portal on a shared design system, which I delivered as a code repository the engineers build from. Market differences live in content and settings, so we design and build things once.",
            why: "Research showed customers did the same few tasks, in the same order, in every market. Only currency, VAT, office rules and opening hours really differed.",
            image: { src: "/work/flovi/offices.webp", alt: "Offices: every location on one map, with its own opening hours, manager and status", kind: "screen" },
          },
          {
            problem: "Lots of usage data, but no clear way to show customers their own usage.",
            explored: "With the help of AI, I turned the usage patterns into charts, tables, timelines, maps and simple counts, and built the strongest ideas as working prototypes with realistic data.",
            solution: "The simplest one, as the home page: a live map with status counts and the latest reservations.",
            why: "In tests with customers in each market, the simplest version worked best. The map answers “where is my car?”, and the counts show what’s happening right now.",
            image: { src: "/work/flovi/reservations.png", alt: "Reservations with status counts: waiting for departure, on the move, completed", kind: "card" },
          },
          {
            problem: "Booking a transfer took too long.",
            solution: "A form that asks one thing at a time, fills in what past bookings already tell us, like pickup and drop-off times from office hours, and shows a live summary next to it.",
            why: "Past bookings showed most fields had the same details every time. We tested the form as a coded prototype, compared how long each step took, and after launch booking was 20% faster.",
            image: { src: "/work/flovi/schedule.png", alt: "Pickup and delivery times filled in, with a summary of when the car departs and arrives", kind: "card" },
          },
          {
            problem: "Customers called to ask where their car was.",
            solution: "A live map on the home page with status filters, and a driver card that shows the route and when the car will arrive.",
            why: "It was the biggest group of support questions, and the first thing most customers checked when they logged in.",
            image: { src: "/work/flovi/tracking.webp", alt: "Live driver card with route progress and arrival time", kind: "card" },
          },
          {
            problem: "Costs were a surprise at the end of every cycle.",
            solution: "The current billing cycle, with trips so far and an estimated total, is always one click away.",
            why: "Finance teams only looked at costs when the invoice arrived. They wanted to see the total grow during the cycle, so they could plan for it.",
            image: { src: "/work/flovi/billing-cycle.webp", alt: "Current billing cycle summary with trips and estimated total", kind: "card" },
          },
        ],
      },
      {
        type: "delight",
        label: "Moments of delight",
        heading: "Small surprises *that save time.*",
        text: "Beyond getting the job done, a few moments make the portal feel like it's on the customer's side.",
        items: [
          {
            title: "The form already knows",
            text: "Offices, addresses and opening hours fill themselves in, and pickup and drop-off times come from office hours. Customers only change what's different this time.",
            image: { src: "/work/flovi/schedule.png", alt: "Schedule: delivery date and time slots, with when the car should depart", kind: "card" },
          },
          {
            title: "Watch your car arrive",
            text: "Every transfer has a live driver card with the route and when the car will arrive, so nobody has to call to ask.",
            image: { src: "/work/flovi/tracking.webp", alt: "Live driver card with route progress and arrival time", kind: "card" },
          },
          {
            title: "No surprise invoices",
            text: "During the billing cycle, finance teams watch the trips so far and an estimated total grow, so the invoice holds no surprises.",
            image: { src: "/work/flovi/billing-cycle.webp", alt: "Current billing cycle summary with trips and estimated total", kind: "card" },
          },
          {
            title: "A friendly thank-you",
            text: "A confirmed booking ends with a Flovi illustration and a thank-you, here in Finnish: “Kiitos, varaus onnistui”.",
            image: { src: "/work/flovi/booked.webp", alt: "Flovi illustration of a booking confirmed: “Kiitos, varaus onnistui” (Thanks, your booking is confirmed)", kind: "illustration" },
          },
        ],
      },
      {
        type: "specs",
        label: "Handoff and craft",
        heading: "Handed off as code, *not as static mockups.*",
        text: "I delivered the design system as a code repository built on shadcn, with the components and states the engineers build from. What customers tested in prototypes is what got built, and I merged design fixes into production myself.",
        items: [
          { title: "Reservation statuses", text: "Requested, assigned, on the road and delivered, each with its own count and filter on the home page." },
          { title: "Four markets", text: "Currency, VAT, office rules and opening hours come from content and settings, so one screen works in every market." },
          { title: "Filled-in fields", text: "Pickup and drop-off times come from office hours, and customers can still change them when they need to." },
          { title: "Live tracking", text: "Every transfer has a driver card with the route and the arrival time." },
          { title: "Billing cycle", text: "While a cycle is open: trips so far, the amount so far and an estimated total. Older invoices are one click away." },
        ],
      },
      {
        type: "tabs",
        label: "The product",
        heading: "Inside the portal.",
        items: [
          {
            label: "Home",
            text: "A live map shows every active transfer. Filters show how many cars are requested, assigned, on the road or delivered, and each reservation shows its route, time and price in one row.",
            image: { src: "/work/flovi/dashboard.webp", alt: "Home: live map, status filters and the latest reservations", kind: "screen" },
          },
          {
            label: "Team members",
            text: "Roles and office access for everyone on the customer’s team, in one place.",
            image: { src: "/work/flovi/team.webp", alt: "Team members page with roles and status", kind: "screen" },
          },
          {
            label: "Invoices",
            text: "Trips so far, the amount so far and an estimated total for the current cycle. Older invoices are one click away.",
            image: { src: "/work/flovi/invoices.webp", alt: "Invoices page with the current billing cycle", kind: "screen" },
          },
        ],
      },
      {
        type: "results",
        label: "Outcomes",
        numbers: [
          { value: "+30%", label: "More customers" },
          { value: "~20 s", label: "To book a transfer" },
          { value: "20%", label: "Faster booking than before" },
          { value: "4 → 1", label: "Four markets, one portal" },
          { value: "-60%", label: "“Where is my car?” questions after the live map" },
          { value: "-90%", label: "Engineering time per feature, built once instead of four times" },
        ],
        text: "The portal works the same way in every market, and it’s faster. Customers follow every transfer live, so questions about where a car is dropped by 60%. And a new feature is built once instead of four times, with 90% less engineering time.",
        sticker: "/work/flovi/signs/lets-roll.svg",
        images: [
          { src: "/artworks/full/flovi-dashboard.webp", alt: "The Flovi live fleet dashboard for four markets", kind: "photo" },
          { src: "/work/flovi/navigation.jpg", alt: "A Flovi driver following the route on his phone", kind: "photo" },
        ],
      },
      {
        type: "measurement",
        label: "What we tracked",
        heading: "One set of numbers *for every market.*",
        text: "All four markets were measured the same way. In tests, AI compared how long each step took across sessions; after launch, Hotjar and Mixpanel tracked the same numbers, and I read them every week to decide what to fix next.",
        items: [
          { title: "Time to book", text: "From opening the form to a confirmed booking: about 20 seconds after launch, 20% faster than before." },
          { title: "Completed bookings", text: "Bookings that were started and finished, in every market." },
          { title: "“Where is my car?” questions", text: "The biggest group of support questions before the live map, down 60% after it." },
          { title: "Engineering time", text: "90% less per feature, now that developers work together on one feature for every market instead of building it four times." },
          { title: "Cost checks", text: "How often finance teams looked at their costs during a billing cycle." },
          { title: "Customers", text: "Up 30% over the project. Sales and the move to one portal both played a part, so this isn't a number for the design alone. The tests below show the design's own effect." },
        ],
      },
      {
        type: "experiments",
        label: "Proving the effect",
        heading: "How we knew *the design made the difference.*",
        text: "A number going up after a release isn't proof on its own. So for every change that mattered, I wrote down what we expected, how we'd test it with real customers, and what must not get worse.",
        items: [
          {
            title: "The booking form",
            hypothesis: "If the form fills in what past bookings already tell us and asks one thing at a time, booking gets faster without more mistakes.",
            test: "An A/B test: the new form against the old one, for split groups of customers.",
            metric: "Time to book and completed bookings.",
            guardrail: "Edited or cancelled bookings, and support contacts about bookings.",
            decision: "The new form shipped to everyone. Booking takes about 20 seconds, 20% faster than before.",
          },
          {
            title: "The live map",
            hypothesis: "If customers can see where their car is, fewer of them will call to ask.",
            test: "A staged rollout: markets with the live map compared with markets still on the old portal, over the same weeks.",
            metric: "“Where is my car?” support questions per booking.",
            decision: "The live map became the home page in every market, and “where is my car?” questions dropped by 60%.",
          },
          {
            title: "The billing cycle",
            hypothesis: "If finance teams see the total grow during the cycle, the invoice stops being a surprise.",
            test: "Before and after in Mixpanel, plus a questionnaire for finance teams.",
            metric: "How often finance teams checked their costs during a cycle.",
            decision: "The current billing cycle stays one click away from every page.",
          },
        ],
      },
      {
        // From Laura's LinkedIn recommendation (6 Nov 2026), word for word.
        type: "quote",
        quote:
          "The thing I enjoyed most was our sparring. We spent time figuring out what would actually work best in each situation, technically, design-wise and for the user, and Ion was always great to think things through with. … I’d happily recommend Ion to any team looking for a product designer who *thinks beyond the screen.*",
        name: "Laura Ruokolainen",
        role: "Key Account Manager, then Product Owner at Flovi",
        photo: "/people/laura-ruokolainen.jpg",
        image: { src: "/work/flovi/laura.jpg", alt: "Laura Ruokolainen in a Flovi coat and hat, by a car at Helsinki Airport", kind: "photo", position: "53% 50%" },
        link: "https://www.linkedin.com/in/ion-cazac/details/recommendations/",
      },
      {
        type: "text",
        label: "What I learned",
        heading: "AI reads the data. *People decide what matters.*",
        body: [
          "AI is great at reading a lot of data and building prototypes fast, but it doesn’t know which patterns matter. The value came from pairing it with real conversations with customers and the teams in each market, and checking every finding before we acted on it.",
          "The rest of the work wasn’t the screens. It was getting four markets to agree on one way of working: the same words, the same steps, and a clear idea of which local differences really matter.",
        ],
      },
    ],
  },
  {
    slug: "orb",
    client: "ORB Innovations",
    title: "Making smart mouthguard data useful for athletes",
    category: "Wearables · IoT · Mobile",
    year: "2023",
    summary:
      "ORB’s smart mouthguard records 20+ performance and wellness metrics in every session. As ORB’s first UX designer, I designed the app that turns them into three clear views, from pairing the mouthguard to live sessions, reports and history.",
    role: "Senior Product Designer",
    timeline: "Jun – Dec 2023",
    team: "Founders, engineering, data science",
    platform: "Mobile app",
    // ORB's app colours: its dark background and its aqua (too light for text on
    // white, so the accent is a deeper teal of the same hue, and the aqua is kept
    // for the big numbers on the dark panel).
    accent: ["#02202e", "#00818a"],
    highlight: "#00fcfb",
    cover: "/work/orb/hero.webp",
    coverPosition: "62% center",
    disclaimer:
      "All numbers, screenshots and brand materials in this case study are the property of ORB Innovations. This case study is for demonstration only, and all trademarks used belong to ORB Innovations.",
    story: [
      {
        type: "hero",
        // ORB's own logo (public/logos/orb.svg, recoloured to ORB's dark navy).
        // The zoom flies through the hole of the "O".
        logo: {
          src: "/work/orb/logo.svg",
          width: 304.442,
          height: 101,
          // The middle of the "O"'s hole (8.24 to 79.3 across, 8.39 to 52.55 down).
          hole: [43.77, 30.47],
        },
        line: "Making smart mouthguard data useful for athletes",
      },
      { type: "intro" },
      {
        type: "overview",
        label: "Company and product",
        heading: "ORB makes a *smart mouthguard* for contact sports.",
        text: "ORB Sport is made from an impression of the athlete's teeth. Besides protecting the teeth, it records heart rate, movement and impacts: more than 20 metrics in every session.",
        items: [
          { title: "What it solves", text: "Shows athletes and coaches how hard a session was, how the athlete moved and every hit they took." },
          { title: "Company", text: "Around 50 people, building the mouthguard's hardware while the app was designed." },
          { title: "Market", text: "Players and athletes who track their performance and health data over time." },
          { title: "Product", text: "The mouthguard and its mobile app: from the impression kit and pairing to live sessions, reports and history." },
          { title: "Business model", text: "B2C: sold to individual athletes only." },
          { title: "Industry", text: "Wearables, health tech and sport." },
        ],
      },
      {
        type: "personas",
        label: "Who it's for",
        heading: "Two people, *one session.*",
        text: "The key flow runs from the impression kit to pairing, a live session and the session report. The end goal: an athlete who understands every session.",
        items: [
          { name: "The athlete", who: "Plays a contact sport and wears the mouthguard in training and in matches.", goal: "Know how hard they worked, how they moved and whether they took a hit, without reading sensor charts." },
          { name: "The coach", who: "Reviews the athlete's sessions.", goal: "See every number with its context: the sport, the type of session and the athlete's history." },
        ],
      },
      {
        type: "flow",
        label: "Getting started",
        heading: "From the box to *the first reading.*",
        device: "phone",
        steps: [
          {
            title: "Know what’s next",
            text: "Every mouthguard is made from an impression of the athlete’s teeth, so the app starts before it exists. Four cards explain what happens, from sending the impression to the first session.",
            image: { src: "/work/orb/next-steps-screen.webp", alt: "Next Steps: what happens after you send your impression, in four cards", kind: "screen" },
          },
          {
            title: "Pair the mouthguard",
            text: "When the mouthguard arrives, pairing happens on one simple screen that shows the progress.",
            image: { src: "/work/orb/connecting.webp", alt: "Connecting to the ORB mouthguard", kind: "screen" },
          },
          {
            title: "Take a reading",
            text: "Measurements come with short tips. For the best heart-rate reading, don’t talk, swallow or move your tongue.",
            image: { src: "/work/orb/measuring.webp", alt: "Measuring heart rate in beats per minute, with a tip for the best reading", kind: "screen" },
          },
        ],
      },
      {
        type: "photos",
        chapter: 1,
        heading: "ORB makes a smart mouthguard.",
        accent: "The app turns what it records into answers.",
        images: [
          { src: "/work/orb/hero.webp", alt: "A boxer checks the ORB app, with the ORB mouthguard in the other hand", kind: "photo", position: "62% 50%" },
        ],
      },
      {
        type: "statement",
        label: "The problem",
        text: "The mouthguard records *20+ metrics* in every session. Athletes and coaches wanted *simple answers,* and the hardware was *still being built.*",
        found:
          "There was nothing quite like it to learn from, so I learned from people and the device: interviews and tests with athletes, talks with coaches, and real session data with the engineers and data scientists.",
        mattered:
          "Athletes wanted to know how hard they worked, how they moved and whether they took a hit, not read sensor charts. And the app had to keep working when the signal or battery dropped mid-game.",
      },
      {
        type: "role",
        role: [
          "I joined ORB as its first UX designer and designed the whole app: research and testing with athletes, flows and wireframes, prototypes, the visual design and the design system.",
          "I worked closely with the founders, developers and data scientists, so every screen matched what the hardware and algorithms could actually do. When they changed, I could adjust quickly.",
        ],
        team: [
          "The founders set the product direction, engineering built the device and the app, and the data scientists built the algorithms behind the metrics. My job was to make every screen match what they could deliver.",
        ],
      },
      {
        type: "specs",
        chapter: 3,
        label: "How I defined the problem",
        heading: "From signals *to a problem we could measure.*",
        text: "With nothing quite like ORB to learn from, I defined the problem from what athletes told us and from what the device actually recorded.",
        items: [
          { title: "What athletes said", text: "In interviews and talks with coaches, athletes said they wanted to know how hard they worked, how they moved and whether they took a hit, not read sensor charts." },
          { title: "What the data showed", text: "Surveys with our target audience ranked the metrics athletes looked for most, and real session data showed how often signal and battery dropped mid-game." },
          { title: "The problem", text: "Athletes can't turn 20+ sensor metrics into an answer, and the app has to keep working when the device loses signal." },
          { title: "Success metrics", text: "Registration completion, from the impression kit to the first session, and task success in usability tests." },
          { title: "Guardrails", text: "Sessions lost to dropped connections." },
        ],
      },
      {
        type: "findings",
        label: "Research and testing",
        heading: "What we learned, *and what it changed.*",
        text: "There was nothing quite like it to learn from, so I learned from people and from the device. I interviewed and tested with athletes, talked to coaches about how they review a session, and went through real session data and the device’s limits with the engineers and data scientists.",
        items: [
          {
            title: "Answers, not data",
            text: "Athletes didn’t want to read sensor charts. They wanted to know how hard they worked, how they moved and whether they took a hit.",
            change: "Every session splits into three views, heart rate, movement and impacts, each answering one question.",
          },
          {
            title: "Context changes everything",
            text: "The same heart rate means something different in training, in a match, or with an injury that hasn’t healed. Numbers needed the story of the session around them.",
            change: "A short report after each session adds the sport, the session type, how hard it felt and notes.",
          },
          {
            title: "The connection will drop",
            text: "A mouthguard in a moving athlete’s mouth loses signal and battery. The app had to expect this, not treat it as an error.",
            change: "Signal and battery are always on screen, with a reconnecting state instead of an error.",
          },
          {
            title: "It starts before the first session",
            text: "Every mouthguard is made from an impression, so the first experience is waiting for it to arrive. People wanted to know what happens next.",
            change: "Four Next Steps cards explain what happens, from sending the impression to the first session.",
          },
        ],
      },
      {
        type: "methods",
        label: "Research methods",
        heading: "Athletes in the loop, *again and again.*",
        text: "Qualitative research told us why athletes struggled. Quantitative research told us how many of them and how often. I ran both throughout the project, with Mixpanel, Google Analytics, Maze, HubSpot and Figma prototypes.",
        qualitative: [
          { title: "Interviews", text: "25 interviews with real athletes about their training, matches and pain points." },
          { title: "Moderated usability tests", text: "Athletes tried the main flows on prototypes while I watched, across about 50 iterations." },
          { title: "Product demos", text: "Demos with our target audience, to see which metrics they reached for first." },
        ],
        quantitative: [
          { title: "Maze tests", text: "Unmoderated tests of each iteration, measuring task success and how long a task took." },
          { title: "Surveys", text: "Surveys with athletes to rank the metrics they cared about most." },
          { title: "Funnel analysis", text: "The registration funnel in Mixpanel, to find where people dropped off between the impression kit and the first session." },
          { title: "A/B tests", text: "Two versions of a flow, shown to split groups of early users and compared on one metric." },
        ],
      },
      {
        type: "carousel",
        label: "Process",
        heading: "Designing for hardware *still in the making.*",
        text: "The hardware and algorithms kept changing, so I worked closely with the founders, engineers and data scientists at every step, and tested the app with athletes along the way.",
        items: [
          {
            label: "Interviews",
            title: "Athletes and coaches",
            text: "I interviewed athletes and talked to coaches about how they review a session, to learn which answers they wanted from the data.",
          },
          {
            label: "Data",
            title: "Real sessions, real limits",
            text: "With the engineers and data scientists, I went through real session data and the device’s limits, so every screen matched what the mouthguard could really measure.",
          },
          {
            label: "Flows",
            title: "Failure first",
            text: "I mapped every flow, from impression kit to session report, and planned the reconnecting, low battery and no signal states early.",
          },
          {
            label: "Testing",
            title: "Prototypes with athletes",
            text: "I built prototypes of the main flows and tested them with athletes, then adjusted the screens whenever the hardware or algorithms changed.",
          },
          {
            label: "System",
            title: "A design system, early on",
            text: "Every component and state was documented, so the engineers could build quickly and the app stayed consistent while the product took shape.",
          },
        ],
      },
      {
        type: "iterations",
        chapter: 4,
        label: "Iteration",
        heading: "About 50 iterations, *tested with athletes.*",
        text: "The hardware and algorithms kept changing, so the app was never finished in one go. Every iteration went to athletes on prototypes and in Maze tests, and what they did shaped the next one.",
        rounds: [
          {
            title: "One dashboard or three views?",
            tried: "One long dashboard with every metric, against three views: heart rate, movement and impacts. Both went to athletes in Maze tests.",
            learned: "Athletes didn't want to read sensor charts. They wanted to know how hard they worked, how they moved and whether they took a hit.",
            changed: "Three views, each answering one question, with more detail one tap away.",
          },
          {
            title: "What happens before the first session?",
            tried: "Onboarding with and without the Next Steps cards, in an A/B test with early users.",
            learned: "The first experience is waiting for the mouthguard to be made, and people wanted to know what happens next.",
            changed: "Four Next Steps cards. Registration completion rose from 35% to about 80% for early users.",
          },
          {
            title: "When the signal drops",
            tried: "Testing with real session data, where the mouthguard lost signal and battery mid-game.",
            learned: "For a mouthguard in a moving athlete's mouth, a dropped connection is normal, not an error.",
            changed: "Signal and battery always on screen, and a reconnecting state instead of an error.",
          },
        ],
      },
      {
        type: "text",
        label: "AI in my process",
        heading: "AI-assisted, *from research to testing.*",
        body: [
          "I used AI for research, for defining the target users and for conducting the interviews with athletes and coaches.",
          "It also helped with usability and accessibility testing, alongside the tests with athletes.",
        ],
      },
      {
        type: "fixes",
        label: "Key decisions",
        heading: "Five problems. *Five decisions.*",
        explored: "Market trends, how athletes behave, user patterns, and how gadgets like the mouthguard are distributed.",
        items: [
          {
            problem: "Thousands of data points in every session.",
            solution: "Three areas: heart rate, movement and impacts. Each one answers one question, and more detail is one tap away.",
            why: "Athletes wanted answers, not sensor charts. One question per view kept it simple, with the detail still there for those who wanted it.",
            image: { src: "/work/orb/metrics-overview.webp", alt: "Heart rate, movement and impact screens on three phones", kind: "illustration" },
          },
          {
            problem: "Numbers without context meant nothing.",
            solution: "A short report after each session adds the sport, the session type, how hard it felt and notes. Every metric is shown next to the athlete’s history.",
            why: "The same heart rate means something different in training, in a match, or with an injury that hasn’t healed.",
            image: { src: "/work/orb/session-report.webp", alt: "Session report: name, time, sport, session type, how hard it felt and notes", kind: "card" },
          },
          {
            problem: "Signal and battery could drop mid-game.",
            solution: "Signal and battery are always on screen, and the app shows when it’s reconnecting instead of failing.",
            why: "A mouthguard in a moving athlete’s mouth loses signal and battery. The app had to expect it, not treat it as an error.",
            image: { src: "/work/orb/live-session.webp", alt: "A live session with signal and battery, and the same screen while it reconnects", kind: "card" },
          },
          {
            problem: "A session could be stopped by accident.",
            solution: "To end a session you press and hold, so one tap can’t stop it.",
            why: "Sessions are recorded mid-play, when an accidental tap is easy.",
            image: { src: "/work/orb/live-and-report.webp", alt: "A live session with the Hold to end session button, next to its session report", kind: "photo" },
          },
          {
            problem: "The hardware and algorithms kept changing.",
            solution: "A design system with every component and state documented, so screens could change fast and still stay consistent. Even toasts have their types, placement and motion specified.",
            why: "The device’s limits and the algorithms changed often. Documented components let the screens change fast without drifting apart.",
            image: { src: "/work/orb/toasts.webp", alt: "Toast specification: three types, placement and motion", kind: "card" },
          },
        ],
      },
      {
        type: "delight",
        label: "Moments of delight",
        heading: "Answers that *feel personal.*",
        text: "Wearable data can feel cold. A few details make the app feel like it knows the athlete.",
        items: [
          {
            title: "The wait becomes part of it",
            text: "While the mouthguard is made from their impression, four Next Steps cards show athletes what happens next.",
            image: { src: "/work/orb/next-steps-screen.webp", alt: "Next Steps: what happens after you send your impression, in four cards", kind: "screen" },
          },
          {
            title: "Every hit, mapped",
            text: "Each impact shows its g-force on each side and where it landed.",
            image: { src: "/work/orb/impacts.webp", alt: "Impacts with the average g-force per side and the impact region", kind: "photo", position: "50% 40%" },
          },
          {
            title: "Tips for a better reading",
            text: "Readings come with short tips. For heart rate: don't talk, swallow or move your tongue.",
            image: { src: "/work/orb/measuring.webp", alt: "Measuring heart rate in beats per minute, with a tip for the best reading", kind: "screen" },
          },
          {
            title: "Feedback that stays out of the way",
            text: "Toasts slide in from the right and out to the left in 300ms, and are gone after three seconds, so they never get in the way of a game.",
            image: { src: "/work/orb/toasts.webp", alt: "Toast specification: three types, placement and motion", kind: "card" },
          },
        ],
      },
      {
        type: "tabs",
        label: "The product",
        heading: "Three views of *every session.*",
        items: [
          {
            label: "Heart rate",
            text: "Your effort across the session, and how long you spent in each intensity zone. Each metric is shown with the session details and your history, never as a number on its own.",
            image: { src: "/work/orb/heart-rate.webp", alt: "Heart-rate overview with the session trace and time in each intensity zone", kind: "photo", position: "50% 30%" },
          },
          {
            label: "Movement",
            text: "Pace, motion, steps and distance, with a short explanation of what movement intensity means.",
            image: { src: "/work/orb/movement.webp", alt: "Movement overview with intensity and distance", kind: "photo", position: "50% 30%" },
          },
          {
            label: "Impacts",
            text: "Each hit, its g-force on each side and where it landed.",
            image: { src: "/work/orb/impacts.webp", alt: "Impacts with the average g-force per side and the impact region", kind: "photo", position: "50% 40%" },
          },
        ],
      },
      {
        type: "specs",
        label: "Handoff and craft",
        heading: "Every state, *specified.*",
        text: "The hardware was still changing, so I documented every component, state and rule for the engineers, down to motion and timing.",
        items: [
          { title: "Reconnecting", text: "When the signal drops, the screen says it’s reconnecting instead of showing an error." },
          { title: "Signal and battery", text: "Always on screen during a live session." },
          { title: "Ending a session", text: "Press and hold, so one tap can’t stop it." },
          { title: "Readings", text: "Each measurement comes with a short tip. For heart rate: don’t talk, swallow or move your tongue." },
          { title: "Toasts", text: "Three types (error, warning and info), 20pt above the main button, in from the right and out to the left in 300ms, gone after three seconds." },
          { title: "Screen sizes", text: "Every layout specified from iPhone SE to iPhone 15 Pro Max, with margins growing from 12pt to 20pt." },
        ],
      },
      {
        type: "photos",
        heading: "Specified for every iPhone,",
        accent: "from SE to 15 Pro Max.",
        images: [
          { src: "/work/orb/responsive.webp", alt: "The Home screen laid out on iPhone SE, 8 Plus, X and 15 Pro Max, with margins from 12pt to 20pt", kind: "card" },
        ],
      },
      {
        type: "results",
        label: "Outcomes",
        numbers: [
          { value: "~80%", label: "Registration completion for early users, up from 35%" },
          { value: "25", label: "Interviews with real athletes" },
          { value: "~50", label: "Iterations on the main flows" },
        ],
        text: "We tracked registration completion in Mixpanel: it rose from 35% to about 80% for early users. Athletes go from impression kit to their first session, record reliably even in tough conditions, and review more than 20 metrics in three clear views.",
      },
      {
        type: "experiments",
        label: "Proving the effect",
        heading: "How we knew *the design made the difference.*",
        text: "A number going up after a release isn't proof on its own. So for every change that mattered, I wrote down what we expected, how we'd test it with real customers, and what must not get worse.",
        items: [
          {
            title: "Getting to the first session",
            hypothesis: "If people know what happens between ordering and the first session, more of them will finish registering.",
            test: "An A/B test of onboarding with and without the Next Steps cards.",
            metric: "Registration completion in Mixpanel.",
            decision: "The Next Steps cards shipped. Registration completion rose from 35% to about 80% for early users.",
          },
          {
            title: "Three views, not one dashboard",
            hypothesis: "If each session splits into heart rate, movement and impacts, athletes find their answer faster.",
            test: "Maze tests comparing the three views with one long dashboard, on the same tasks.",
            metric: "Task success and time to answer “how hard did I work?”",
            decision: "Three views, each answering one question.",
          },
        ],
      },
      {
        type: "quote",
        quote:
          "Ion joined ORB as our first UX Designer and he knocked our design needs out of the park, even with the challenges of working with development IoT hardware. His work gave ORB *a great start and a strong direction.*",
        name: "Thomas Quinn",
        role: "CTO & Co-Founder, ORB Innovations",
        photo: "/people/thomas-quinn.jpg",
        link: "https://www.linkedin.com/in/ion-cazac/details/recommendations/",
      },
      {
        type: "text",
        label: "What I learned",
        heading: "Design for *failure first.*",
        body: [
          "When the hardware is still in development, design for failure first. Planning the reconnecting, low battery and no signal states early made the main flow simpler, and kept the app honest about what the device could really measure.",
          "And a number is only an answer with its context. The sport, the type of session, how hard it felt and the athlete’s history turned sensor data into something an athlete could act on.",
        ],
      },
    ],
  },
  {
    slug: "profit",
    client: "Profit.com",
    title: "Designing the first all-in-one trading simulation app",
    category: "Fintech · iOS · Design system",
    year: "2022",
    summary:
      "Profit.com puts global markets, news, community and trading games in one app. I led the design for two years, from market research to the native iOS app, one design system for iOS and web, and Arena, a trading game with prizes of up to $30,000 a month.",
    role: "Senior Product Designer",
    timeline: "Mar 2022 – Feb 2024",
    team: "Product, iOS & web engineering, marketing",
    platform: "iOS (native), Web",
    // Profit.com's dark green and its green. The green is too light for text on
    // white, so the accent is a deeper green of the same hue, and the brand green
    // is kept for the big numbers on the dark panel.
    accent: ["#05211b", "#1a8467"],
    highlight: "#25b48e",
    cover: "/work/profit/discover-analyze-profit.webp",
    disclaimer:
      "All numbers, screenshots and brand materials in this case study are the property of Profit.com. This case study is for demonstration only, and all trademarks used belong to Profit.com.",
    story: [
      {
        type: "hero",
        // Profit.com's own logo (public/logos/profit.svg, its black recoloured to
        // the brand's dark green). The zoom flies through the hole of the "o".
        logo: {
          src: "/work/profit/logo.svg",
          width: 113,
          height: 26,
          // The middle of the "o" (54.61 to 68.93 across, 6.57 to 20.47 down).
          hole: [61.77, 13.52],
        },
        line: "Designing the first all-in-one trading simulation app",
      },
      { type: "intro" },
      {
        type: "overview",
        label: "Company and product",
        heading: "Profit.com puts *markets, news, community and trading games* in one app.",
        text: "Real market data and news, a community of traders, and Arena, where people trade with virtual money, compete and win real prizes.",
        items: [
          { title: "What it solves", text: "Learning to trade without risking real money, and without jumping between apps for data, news and discussion." },
          { title: "Company", text: "A mid-size fintech company, up to 200 people at its peak." },
          { title: "Market", text: "Everyone from early beginners to professional traders, next to brokers, market data and news apps, trading communities and simulators." },
          { title: "Product", text: "An all-in-one platform for stocks, ETFs, bonds, crypto and mutual funds: economic calendars, screeners, watchlists, interactive charts, widgets, risk-free simulated trading and educational market research, on iOS and the web." },
          { title: "Business model", text: "B2C: free to play, with Rookie, Pro and Guru plans for premium content like the Weekly Brief." },
          { title: "Industry", text: "Fintech and finance." },
        ],
      },
      {
        type: "personas",
        label: "Who it's for",
        heading: "Three kinds of trader, *one app.*",
        text: "The key flow runs from Discover to a ticker and into a tournament in Arena. The end goal: a trader who learns on real markets and comes back every day.",
        items: [
          { name: "The curious beginner", who: "Wants to learn to trade.", goal: "Learn on real markets without risking real money." },
          { name: "The competitive player", who: "Loves rankings and prizes.", goal: "A reason to come back every day: tournaments, battles and real prizes." },
          { name: "The active trader", who: "Trades every day.", goal: "Pro charts and fast data, one tap away." },
        ],
      },
      {
        type: "flow",
        label: "The main flow",
        heading: "From the news *to the trade.*",
        device: "phone",
        steps: [
          {
            title: "Discover the markets",
            text: "Stocks, crypto, indices and forex in one view, with popular companies, a chart comparing markets, live index cards and the latest news.",
            image: { src: "/work/profit/discover.webp", alt: "Discover screen with global markets, a comparison chart and news", kind: "screen" },
          },
          {
            title: "Follow what matters",
            text: "The Watchlist shows every asset you follow, with the price and daily change. Swipe a ticker to share it in a chat.",
            image: { src: "/work/profit/watchlist.webp", alt: "My Watchlist with stocks and crypto", kind: "screen" },
          },
          {
            title: "Open a ticker",
            text: "The price chart, key stats and what analysts recommend, shown as one simple gauge. Advanced charts are one tap away.",
            image: { src: "/work/profit/ticker.webp", alt: "Tesla ticker with its chart and the analyst recommendation", kind: "screen" },
          },
          {
            title: "Trade it in Arena",
            text: "Trade shows the tournaments where you can trade the asset. Here, Cash Kings: real market prices, virtual money and real prizes.",
            image: { src: "/work/profit/arena.webp", alt: "Arena trading screen in the Cash Kings tournament", kind: "screen" },
          },
        ],
      },
      {
        type: "photos",
        chapter: 1,
        heading: "Real markets, virtual money.",
        accent: "Real prizes.",
        images: [
          { src: "/work/profit/arena-phones.webp", alt: "Arena trading screen and the Watchlist on two phones", kind: "illustration" },
        ],
      },
      {
        type: "statement",
        label: "The problem",
        text: "Learning to trade meant *risking real money* or using *boring paper-trading apps.* And market data, news and discussion were *spread across different apps.*",
        found:
          "Market research across brokers, market data and news apps, trading communities and simulators, then surveys and card sorting to build personas and shape the navigation.",
        mattered:
          "Beginners were afraid of losing real money, paper trading got boring after a week, and people jumped between apps to follow markets, news and the talk around them.",
      },
      {
        type: "role",
        role: [
          "I was the Senior Product Designer on Profit.com for two years and owned the whole experience: market research and positioning, information architecture, user flows and wireframes, UI and prototypes, usability testing, and the design system the engineers built from.",
        ],
        team: [
          "I presented the research and design direction to the leadership team, and worked every day with product owners, iOS and web engineers, and marketing. The engineers built the app from the design system I owned.",
        ],
      },
      {
        type: "specs",
        chapter: 3,
        label: "How I defined the problem",
        heading: "From signals *to a problem we could measure.*",
        text: "I started from the market and the people in it, and only called something a problem when interviews and numbers pointed the same way.",
        items: [
          { title: "What traders said", text: "In interviews, beginners said they were afraid of losing real money, and people who tried paper trading said it got boring after a week." },
          { title: "What the data showed", text: "Surveys and card sorting gave us three personas, and market research across brokers, data apps, communities and simulators showed that no app served all three." },
          { title: "The problem", text: "People want to learn to trade on real markets without risking real money, and without jumping between apps for data, news and discussion." },
          { title: "Success metrics", text: "How many people come back every day, and how many join a tournament in Arena." },
          { title: "Guardrails", text: "App Store rating and user satisfaction." },
        ],
      },
      {
        type: "findings",
        label: "Research and testing",
        heading: "What we learned, *and what it changed.*",
        text: "I started with market research: brokers, market data and news apps, trading communities and simulators. Surveys and card sorting gave us three personas, the curious beginner, the competitive player and the active trader. No app served all three.",
        items: [
          {
            title: "Fear of losing money",
            text: "Beginners wanted to learn on real markets without real risk. Virtual money took the fear away, and real prices kept it meaningful.",
            change: "Arena: real market prices, virtual money.",
          },
          {
            title: "A reason to come back",
            text: "Paper trading on its own got boring after a week. Rankings, prizes and short challenges gave people a reason to return every day.",
            change: "Tournaments, 1-to-1 battles, leaderboards and daily wins.",
          },
          {
            title: "Depth when you want it",
            text: "Active traders wanted pro charts and data that confused beginners. The same screen had to work for both.",
            change: "Every ticker starts simple. Advanced charts are one tap away.",
          },
          {
            title: "Trading is social",
            text: "People talked about markets in other apps and shared screenshots of tickers. The conversation belonged next to the data.",
            change: "Chat inside the app, with live ticker cards and bull or bear reactions to the news.",
          },
        ],
      },
      {
        type: "methods",
        label: "Research methods",
        heading: "Finding the fit *for an all-in-one app.*",
        text: "Qualitative research told us why people traded the way they did. Quantitative research told us how many of them and how often. Mixpanel, Google Analytics, Maze, HubSpot and Figma prototypes covered both.",
        qualitative: [
          { title: "Interviews", text: "With traders and with stakeholders, to find the pain points in how people learn and trade." },
          { title: "Usability tests", text: "Beginners and active traders tried the key flows, onboarding, a ticker and joining a tournament, on prototypes." },
          { title: "Card sorting", text: "To shape the navigation around how people group markets, news and community." },
          { title: "Stakeholder presentations", text: "Research and design direction presented to the leadership team, to agree on the improvements." },
        ],
        quantitative: [
          { title: "Surveys", text: "Surveys to build the personas, and internal satisfaction surveys after launch, which put satisfaction at about 95%." },
          { title: "Retention and funnels", text: "Mixpanel retention and conversion, before and after each change." },
          { title: "A/B tests", text: "Two versions of a flow, shown to split groups of users and compared on one metric." },
        ],
      },
      {
        type: "carousel",
        label: "Process",
        heading: "From research *to a clear direction.*",
        text: "The gap between the three personas became our market fit, and the brief for everything that followed. Prototypes let us test it with users before development started.",
        items: [
          {
            label: "Research",
            title: "The market first",
            text: "I compared brokers, market data and news apps, trading communities and simulators: what each one did well, and where it let people down.",
          },
          {
            label: "Personas",
            title: "Three kinds of trader",
            text: "Surveys and card sorting shaped three personas, the curious beginner, the competitive player and the active trader, and the navigation.",
          },
          {
            label: "Structure",
            title: "Flows and wireframes",
            text: "I turned the research into the information architecture, user flows and wireframes for every part of the app.",
          },
          {
            label: "Testing",
            title: "Prototypes, early",
            text: "Clickable prototypes let us test the main flows with users early, before anything went into development.",
          },
          {
            label: "Leadership",
            title: "One direction",
            text: "I presented the research and design direction to the leadership team, so everyone was aligned before development started.",
          },
        ],
      },
      {
        type: "iterations",
        chapter: 4,
        label: "Iteration",
        heading: "Prototypes first, *then development.*",
        text: "Clickable prototypes let us test the main flows with beginners and active traders before anything went into development, and the results decided what changed.",
        rounds: [
          {
            title: "Where does everything live?",
            tried: "Card sorting and surveys on how people group markets, news, community and practice.",
            learned: "No app served the beginner, the competitive player and the active trader at once.",
            changed: "One app with five tabs: Discover, Watchlist, Arena, Chat and Wallet, with Arena in the middle.",
          },
          {
            title: "Simple first, depth on demand",
            tried: "Usability tests of a ticker with beginners and with active traders.",
            learned: "Active traders wanted pro charts, and the same charts confused beginners.",
            changed: "Every ticker starts simple. Advanced charts are one tap away.",
          },
          {
            title: "A reason to come back",
            tried: "An A/B test of tournaments and daily wins against plain paper trading.",
            learned: "Paper trading on its own got boring after a week. Rankings, prizes and short challenges brought people back.",
            changed: "Tournaments, 1-to-1 battles, leaderboards and daily wins in Arena, where about 100,000 active users joined paid tournaments.",
          },
        ],
      },
      {
        type: "text",
        label: "AI in my process",
        heading: "AI for data, research *and fast prototypes.*",
        body: [
          "We used AI for market data analytics, for research and for quick prototyping.",
        ],
      },
      {
        type: "fixes",
        label: "Key decisions",
        heading: "Five problems. *Five decisions.*",
        explored: "Our target users and how they behave, market allocation, and retention and conversion rates.",
        items: [
          {
            problem: "Data, news, community and practice lived in different apps.",
            solution: "One app with five tabs: Discover, Watchlist, Arena, Chat and Wallet. Arena sits in the middle, because the trading games are what make Profit.com different.",
            why: "No app served the beginner, the competitive player and the active trader at once. That gap was the brief.",
            image: { src: "/work/profit/discover-watchlist.webp", alt: "Discover and Watchlist screens on two phones", kind: "card" },
          },
          {
            problem: "Paper trading didn’t keep people coming back.",
            solution: "Arena turns practice into a game, free to play, with tournaments, 1-to-1 battles, leaderboards and real prizes of up to $30,000 a month, plus daily wins.",
            why: "Rankings, prizes and short challenges gave people a reason to come back every day.",
            image: { src: "/work/profit/discover-analyze-profit.webp", alt: "Discover, Analyze & Profit: Playtrade with monthly prizes of up to $30,000", kind: "photo" },
          },
          {
            problem: "Beginners and pros needed different levels of detail.",
            solution: "Every ticker starts simple. Advanced charts, vertical or horizontal, with drawing tools and indicators, are one tap away.",
            why: "Active traders wanted pro charts, and the same charts confused beginners.",
            image: { src: "/work/profit/ticker-flow.webp", alt: "A ticker leading to vertical and horizontal advanced charts and the Trade sheet", kind: "card" },
          },
          {
            problem: "People missed the events that move markets.",
            solution: "Economic releases, earnings and dividends got their own screens and charts, with live notifications for the companies people follow.",
            why: "Markets move on events, and people missed the ones that mattered to them.",
            image: { src: "/work/profit/event-charts.webp", alt: "Charts for economic, earnings and dividend events", kind: "card" },
          },
          {
            problem: "A product this big could look different on iOS and web.",
            solution: "A custom design system built on native iOS components, with the same styles and patterns on the web. Arena got its own components, with every state and rule documented.",
            why: "Building on what iOS already does well kept the app fast and familiar, and one system kept iOS and web the same.",
            image: { src: "/work/profit/arena-states.webp", alt: "Every state of the 1-to-1 and tournament cards, with the rules behind them", kind: "card" },
          },
        ],
      },
      {
        type: "delight",
        label: "Moments of delight",
        heading: "Trading, *made fun.*",
        text: "Profit.com is a finance app people played. These moments turned practice into something people came back for.",
        items: [
          {
            title: "Real prizes for virtual trades",
            text: "Arena tournaments and 1-to-1 battles, with real prizes of up to $30,000 a month.",
            image: { src: "/work/profit/arena.webp", alt: "Arena trading screen in the Cash Kings tournament", kind: "screen" },
          },
          {
            title: "The last minute counts",
            text: "In the last minute of a game the timer turns red, and a green dot shows what changed while you were away.",
            image: { src: "/work/profit/arena-states.webp", alt: "Every state of the 1-to-1 and tournament cards, with the rules behind them", kind: "card" },
          },
          {
            title: "Type $BTC, get a live price",
            text: "In group chats, typing a ticker brings up a live price card, and people react to the news with a bull or a bear.",
            image: { src: "/work/profit/chat-group.webp", alt: "Group chat with live ticker cards", kind: "screen" },
          },
          {
            title: "The Weekly Brief, on the go",
            text: "The Weekly Brief is one tap from Discover, with audio for listening on the go.",
            image: { src: "/work/profit/weekly-brief-flow.webp", alt: "From Discover to the subscription plans and the Weekly Brief audio player", kind: "card" },
          },
        ],
      },
      {
        type: "specs",
        label: "Handoff and craft",
        heading: "Every state of every card, *documented.*",
        text: "Arena got its own component set. Every card had a state for each moment of a game, with the rules behind it written down for the engineers.",
        items: [
          { title: "Joined, not open yet", text: "The card counts down to the start." },
          { title: "Open, no trade yet", text: "A clear Open Trade button." },
          { title: "During play", text: "Your live position, right on the card." },
          { title: "The last minute", text: "The timer turns red." },
          { title: "While you were away", text: "A green dot on the Arena tab and a short highlight on the card show what changed." },
          { title: "iOS and web", text: "Built on native iOS components, with the same styles and patterns carried over to the web." },
        ],
        image: { src: "/work/profit/tournament-system.webp", alt: "Arena components: leaderboard, rules, timers, card states and artwork, documented for engineering", width: 2000, height: 360 },
      },
      {
        type: "tabs",
        label: "Community",
        heading: "The conversation, *next to the data.*",
        device: "phone",
        items: [
          {
            label: "Group chat",
            text: "Group chats understand tickers. Type $BTC and a live price card shows up in the message.",
            image: { src: "/work/profit/chat-group.webp", alt: "Group chat with live ticker cards", kind: "screen" },
          },
          {
            label: "News",
            text: "News channels bring in sources like BBC News and Bloomberg, and people react to each story with a bull or a bear.",
            image: { src: "/work/profit/news-feed.webp", alt: "News feed channel with bull and bear reactions", kind: "screen" },
          },
          {
            label: "Events",
            text: "Each event shows the expected impact, the previous, forecast and actual values, and how results compared with expectations over time.",
            image: { src: "/work/profit/economic-event.webp", alt: "Economic event with impact, forecast and actual values", kind: "screen" },
          },
          {
            label: "Private rooms",
            text: "Anyone can start a trading community and invite people to a private room with a link.",
            image: { src: "/work/profit/invite-link.webp", alt: "Invite link for a private trading room", kind: "screen" },
          },
        ],
      },
      {
        type: "photos",
        heading: "The Weekly Brief, one tap from Discover,",
        accent: "with audio for on the go.",
        images: [
          { src: "/work/profit/weekly-brief-flow.webp", alt: "From Discover to the subscription plans and the Weekly Brief audio player", kind: "card" },
        ],
      },
      {
        type: "results",
        label: "Outcomes",
        numbers: [
          { value: "100k", label: "Active users who joined paid tournaments in Arena" },
          { value: "5M", label: "Unique users at the peak" },
          { value: "4.8", label: "App Store rating, out of 5" },
          { value: "95%", label: "User satisfaction in our internal surveys" },
        ],
        text: "About 100,000 active users joined paid tournaments in Arena. Profit.com grew to around 5 million unique users at its peak, kept a 4.8 rating on the App Store and raised $18\u00a0million in investment. We tracked success in Mixpanel, and internal surveys put user satisfaction at about 95%.",
      },
      {
        type: "experiments",
        label: "Proving the effect",
        heading: "How we knew *the design made the difference.*",
        text: "A number going up after a release isn't proof on its own. So for every change that mattered, I wrote down what we expected, how we'd test it with real customers, and what must not get worse.",
        items: [
          {
            title: "A reason to come back",
            hypothesis: "If Arena adds rankings, prizes and short challenges, people come back every day instead of dropping off after a week.",
            test: "An A/B test of tournaments and daily wins against plain paper trading.",
            metric: "How many people come back each day and each week.",
            decision: "Tournaments, 1-to-1 battles, leaderboards and daily wins shipped in Arena. About 100,000 active users joined paid tournaments.",
          },
          {
            title: "Simple first, depth on demand",
            hypothesis: "If every ticker starts simple with advanced charts one tap away, both beginners and active traders get what they need.",
            test: "Usability tests with both groups, then Mixpanel on how many people opened the advanced charts.",
            metric: "Task success for beginners, and use of advanced charts by active traders.",
            decision: "Every ticker starts simple. Advanced charts are one tap away.",
          },
          {
            title: "Satisfaction after launch",
            hypothesis: "One app for markets, news, community and games feels better than jumping between apps.",
            test: "Internal satisfaction surveys and the App Store rating, tracked after every release.",
            metric: "User satisfaction and App Store rating.",
            decision: "Satisfaction stayed at about 95% and the rating at 4.8.",
          },
        ],
      },
      {
        // From Vadim's LinkedIn recommendation, word for word.
        type: "quote",
        quote: "Any web, including responsive version, and mobile, specifically iOS apps are *treated like a piece of art* by Ion.",
        name: "Vadim Armăsaru",
        role: "Project Manager at Profit.com",
        photo: "/people/vadim-armasaru.jpg",
        link: "https://www.linkedin.com/in/ion-cazac/details/recommendations/",
      },
      {
        type: "text",
        label: "What I learned",
        heading: "Simple first, *depth on demand.*",
        body: [
          "Designing for beginners and experienced traders at once is mostly about layers. Keep the first screen simple and friendly, and only show the depth, like advanced charts, indicators and event data, when someone asks for it.",
          "Telling B2B and B2C customers apart is a must. They use the same tools with completely different needs, so the business side needs its own space and its own way of communicating inside the same product.",
          "And a game can be serious. People didn't use Arena only as a trading game: they used it as training, making real-life decisions risk-free before putting real money into the market. That made it a game changer for the trading community.",
        ],
      },
    ],
  },
  {
    slug: "digma",
    client: "Digma",
    title: "A design system that brought Digma into every IDE",
    category: "Developer tools · Design system · AI",
    year: "2024",
    summary:
      "Digma finds performance and scaling problems in code before they reach production. I built the design system used across all its IDE plugins and web app, and designed its AI agents experience. Digma was later acquired by JetBrains.",
    role: "Senior Product Designer",
    timeline: "Feb 2024 – Apr 2025",
    team: "Product, engineering",
    platform: "IDE plugins, Web",
    accent: ["#13132b", "#5b5ee6"],
    cover: "/work/digma/ide-plugin.webp",
    disclaimer:
      "All numbers, screenshots and brand materials in this case study are the property of Digma. This case study is for demonstration only, and all trademarks used belong to Digma.",
    story: [
      {
        type: "hero",
        // Digma's own logo (public/logos/digma.svg, recoloured to Digma's dark
        // navy). The zoom flies through the hole of the "D".
        logo: {
          src: "/work/digma/logo.svg",
          width: 127,
          height: 33,
          // The middle of the "D"'s hole (4.42 to 19.84 across, 4.04 to 22.69 down).
          hole: [12.13, 13.37],
        },
        line: "A design system that brought Digma into every IDE",
      },
      { type: "intro" },
      {
        type: "overview",
        label: "Company and product",
        heading: "Digma finds problems in code *before they reach production.*",
        text: "A preemptive observability tool: it uses standard observability data to find performance and scaling problems, the kind tests miss, and shows them to developers in their IDE while they code.",
        items: [
          { title: "What it solves", text: "The root causes of potential code issues, the kind tests miss, found before they reach production." },
          { title: "Company", text: "A small team, up to 20 people. Digma was later acquired by JetBrains." },
          { title: "Market", text: "Developers and big tech companies." },
          { title: "Product", text: "Continuous, pre-emptive observability that runs locally in the IDE: IDE plugins and a web app, and later AI agents that investigate incidents." },
          { title: "Business model", text: "B2B: built for engineering teams." },
          { title: "Industry", text: "Developer tools." },
        ],
      },
      {
        type: "personas",
        label: "Who it's for",
        heading: "Who uses Digma, *and who builds it.*",
        text: "The key flow, all inside the IDE with the Digma plugin: spot a potential bottleneck or slow query in the code, find its root cause and trace it with observability. The end goal: problems caught before they reach production.",
        items: [
          { name: "The developer", who: "Writes code all day in their IDE.", goal: "See performance issues next to the code that causes them, without leaving the editor." },
          { name: "Digma's engineers", who: "Built most of Digma's UI themselves.", goal: "Build full screens from shared parts, without waiting for a new design." },
          { name: "The incident team", who: "Handles incidents in production.", goal: "Follow the agents' investigation, chat with them and set the team's own rules." },
        ],
      },
      {
        type: "photos",
        chapter: 1,
        heading: "Digma finds problems in code before release,",
        accent: "right where developers work.",
        images: [
          { src: "/work/digma/ide-plugin.webp", alt: "Digma panel inside the IDE, next to the code it analyses", kind: "photo", position: "80% 50%" },
        ],
      },
      {
        type: "statement",
        label: "The problem",
        text: "Digma’s UI lives *inside developers’ code editors.* It was built *screen by screen,* so the same things looked and worked differently, and every feature started *almost from zero.*",
        found:
          "An audit of every screen in the IDE plugins and the web app, talks with the engineers who built the UI, and a close look at how developers used Digma inside their editors.",
        mattered:
          "Developers saw the same things look and work differently from one panel to the next, right next to their code. And every new feature started almost from zero.",
      },
      {
        type: "role",
        role: [
          "As Senior Product Designer, I owned the design system: the audit, the structure, the foundations and components, the documentation, and rolling it out to the developers.",
          "I also designed product features on top of it, including the AI agents experience that investigates incidents.",
        ],
        team: [
          "Product set the priorities, and engineers built most of the UI themselves, from the component library I made for them.",
        ],
      },
      {
        type: "specs",
        chapter: 3,
        label: "How I defined the problem",
        heading: "From signals *to a problem we could measure.*",
        text: "I defined the problem from two sides: the developers using Digma and the engineers building it.",
        items: [
          { title: "What people said", text: "Developers in interviews and demos, at conferences and online, found the same things looked and worked differently from one panel to the next. Engineers said every feature started almost from zero." },
          { title: "What the data showed", text: "An audit of every screen in the IDE plugins and the web app counted the many versions of the same buttons, issue cards, tooltips and empty states: 12 versions of the button alone." },
          { title: "The problem", text: "Digma's UI looks and works differently next to developers' code, and every new feature takes too long to build." },
          { title: "Success metrics", text: "Time from idea to shipped feature, and support tickets a month." },
          { title: "Guardrails", text: "Feature use in Mixpanel, so speed didn't come at the cost of quality." },
        ],
      },
      {
        type: "findings",
        label: "Research",
        heading: "What the audit showed, *and what it changed.*",
        text: "I put every screen from the IDE plugins and the web app side by side and grouped them by pattern. I also talked to the engineers who built the UI, and looked at how developers used Digma inside their editors.",
        items: [
          {
            title: "One pattern, many versions",
            text: "The same elements, like buttons, issue cards, tooltips and empty states, were built again and again, each a bit different. There were 12 versions of the button alone.",
            change: "One design system, with one documented version of each element.",
          },
          {
            title: "It has to feel native",
            text: "Developers spend all day in their editor. Anything that looked out of place next to their code felt like noise, so the UI had to match the IDE.",
            change: "Components that follow the look of the editor around them.",
          },
          {
            title: "Space is tight",
            text: "Digma lives in narrow side panels and small hints. Every component had to stay readable when it’s small and full of information.",
            change: "Compact components that stay readable in a narrow side panel, like the shared issue card.",
          },
          {
            title: "Engineers build most of the UI",
            text: "Most screens were built directly by engineers. They needed clear components, with every variant and state, that they could use without a designer.",
            change: "A component library with every variant and state, so engineers could build screens on their own.",
          },
        ],
      },
      {
        type: "methods",
        label: "Research methods",
        heading: "Talking to customers, *at conferences and online.*",
        text: "Qualitative research told us why developers struggled. Quantitative research told us how many of them and how often. Mixpanel, Google Analytics, Maze, HubSpot and Figma prototypes covered both.",
        qualitative: [
          { title: "Interviews and demos", text: "With developers using Digma, in person at conferences and remotely online, watching where they got stuck." },
          { title: "Usability tests", text: "Developers worked through real issues in the IDE with the new panels and the shared issue card." },
          { title: "Engineer sessions", text: "Talks with the engineers who built the UI, about what they needed from a component library." },
        ],
        quantitative: [
          { title: "UI audit", text: "Every screen in the IDE plugins and the web app, grouped and counted by pattern." },
          { title: "Surveys", text: "Surveys with developers and with Digma's engineers, before and after the design system." },
          { title: "Analytics before and after", text: "Mixpanel on how developers used each feature, before and after it moved to the design system." },
        ],
      },
      {
        type: "carousel",
        label: "Process",
        heading: "From an audit *to a shared library.*",
        text: "I built the system step by step, together with the engineers who would use it, in their tools and their language.",
        items: [
          {
            label: "Audit",
            title: "Every screen, side by side",
            text: "I grouped every screen from the IDE plugins and the web app by pattern, and found the same elements built again and again.",
          },
          {
            label: "Foundations",
            title: "Icons, type and states",
            text: "I designed the structure of the system from scratch, starting with the foundations: icons, typography and states.",
          },
          {
            label: "Components",
            title: "Every variant, documented",
            text: "Then core components like buttons, navigation, toasts and tooltips, each documented with its variants and states.",
          },
          {
            label: "Library",
            title: "Shared parts for every IDE",
            text: "I turned the system into a reusable component library, so developers could build full screens without waiting for a new design.",
          },
          {
            label: "Rollout",
            title: "For the whole team",
            text: "I introduced the library to the whole development team, and fixed the biggest consistency problems across the product.",
          },
        ],
      },
      {
        type: "iterations",
        chapter: 4,
        label: "Iteration",
        heading: "From an audit *to a system, step by step.*",
        text: "I didn't design the whole system up front. Each step went to the engineers and developers who would use it, and what they said shaped the next one.",
        rounds: [
          {
            title: "Count what exists",
            tried: "An audit of every screen in the IDE plugins and the web app, grouped by pattern.",
            learned: "The same buttons, issue cards, tooltips and empty states were built again and again, each a bit different: 12 versions of the button alone.",
            changed: "Foundations first: icons, typography and states.",
          },
          {
            title: "One issue card",
            tried: "Usability tests with developers working through real issues in the IDE, with the new panels and a shared issue card.",
            learned: "Digma lives in narrow side panels, and every new issue type used to start its layout from zero.",
            changed: "One compact card for N+1 queries, bottlenecks, slow queries and errors.",
          },
          {
            title: "Built with the engineers",
            tried: "Rolling the component library out to the whole development team, with every variant and state documented and versioned.",
            learned: "Engineers built most screens themselves, so they needed parts they could use without a designer.",
            changed: "New features built from shared parts, in under 2 days from idea to shipped instead of about 1.5 weeks.",
          },
        ],
      },
      {
        type: "text",
        label: "AI in my process",
        heading: "AI for analysis *and quick prototypes.*",
        body: [
          "We used AI for analysis, analytics and quick prototyping.",
          "I also used it to explore user heat maps, simulate data and look at how developers used Digma.",
        ],
      },
      {
        type: "fixes",
        label: "Key decisions",
        heading: "Three problems. *Three decisions.*",
        explored: "With the help of AI: user heat maps, data simulations, and how developers used Digma.",
        items: [
          {
            problem: "Inconsistent screens, built one at a time.",
            solution: "A design system built from the ground up: foundations first, then core components, each documented with its variants and states.",
            why: "The audit found the same elements built again and again, each a bit different.",
            image: { src: "/work/digma/ds-foundations.webp", alt: "Design system foundations: icons, typography, buttons, toasters, navigation and tooltips", kind: "card" },
          },
          {
            problem: "Many issue types, each with its own layout.",
            solution: "One issue card that works for N+1 queries, bottlenecks, slow queries and errors. New issue types reuse it instead of starting over.",
            why: "New issue types kept coming. With one flexible card, each one reuses what exists instead of starting over.",
            image: { src: "/work/digma/ds-insights.webp", alt: "Product components: issue cards for N+1 queries, bottlenecks, slow queries and errors", kind: "card" },
          },
          {
            problem: "The UI had to feel at home in every IDE.",
            solution: "Components that follow the look of the editor around them, so Digma feels like part of the IDE and not a web page inside it.",
            why: "Developers spend all day in their editor. Anything that looked out of place next to their code felt like noise.",
            image: { src: "/work/digma/ide-panel.webp", alt: "The Digma panel in the IDE: a code nexus point and a bottleneck", kind: "card" },
          },
        ],
      },
      {
        type: "specs",
        chapter: 5,
        label: "Complex made simple",
        heading: "Observability data, *readable next to the code.*",
        text: "Digma works with traces and performance data, a lot of detail for a narrow side panel. The design turned it into a few clear answers, right where developers write code.",
        items: [
          { title: "From traces to an issue", text: "Performance data becomes one issue card next to the code that causes it: an N+1 query, a bottleneck, a slow query or an error." },
          { title: "What to do next", text: "Every issue comes with its actions: dismiss it, recheck it or trace it." },
          { title: "When it matters", text: "Errors show where and when they started, with a warning when they could affect production." },
          { title: "From incident to fix", text: "In production, a team of AI agents works through an incident step by step, and developers follow along." },
        ],
      },
      {
        type: "delight",
        label: "Moments of delight",
        heading: "Little things *developers notice.*",
        text: "Developers are a tough audience. These details made Digma feel like part of their tools.",
        items: [
          {
            title: "Feels like part of the IDE",
            text: "Components follow the look of the editor around them, so Digma never looks like a web page inside the IDE.",
            image: { src: "/work/digma/ide-panel.webp", alt: "The Digma panel in the IDE: a code nexus point and a bottleneck", kind: "card" },
          },
          {
            title: "Watch the agents work",
            text: "Developers follow a team of AI agents, from Watchman and Triage to Code Resolution and a Validator, as they investigate an incident, and can chat with them.",
            image: { src: "/work/digma/agents-screen.webp", alt: "Incident view with AI agents working through an issue", kind: "screen" },
          },
          {
            title: "Connect in a few steps",
            text: "Teams connect their own tools through MCP servers and a setup wizard with ready code snippets.",
            image: { src: "/work/digma/wizard.webp", alt: "Setup wizard with a code snippet for an integration", kind: "card" },
          },
        ],
      },
      {
        type: "specs",
        label: "Handoff and craft",
        heading: "Built for engineers *to build from.*",
        text: "Most screens were built by engineers, so every component came with its variants and states, documented and versioned.",
        items: [
          { title: "Foundations", text: "Icons, typography, buttons, toasters, navigation and tooltips, each with its variants." },
          { title: "Issue states", text: "New and active issues, with actions like dismiss, recheck and trace." },
          { title: "Errors", text: "Where and when each error started, and a warning when it could affect production." },
          { title: "Versions", text: "Every component page shows its version and when it was last updated." },
          { title: "Every IDE", text: "Components follow the editor’s look, so the same parts feel native in each IDE." },
        ],
      },
      {
        type: "flow",
        chapter: 5,
        label: "AI agents",
        heading: "From code issues *to AI agents.*",
        steps: [
          {
            title: "Follow the investigation",
            text: "A team of agents, from Watchman and Triage to Code Resolution and a Validator, works through an incident step by step. Developers follow along and chat with them.",
            image: { src: "/work/digma/agents-screen.webp", alt: "Incident view with AI agents working through an issue", kind: "screen" },
          },
          {
            title: "Set the flow",
            text: "Templates decide how the agents work: in which order, with which tools and with which prompts.",
            image: { src: "/work/digma/template-screen.webp", alt: "Template for the incident agent flow", kind: "screen" },
          },
          {
            title: "Add team rules",
            text: "Directives add the team’s own rules, like where the infrastructure files are, for the agents to follow.",
            image: { src: "/work/digma/directives-screen.webp", alt: "Directives table with conditions and rules", kind: "screen" },
          },
        ],
      },
      {
        type: "photos",
        heading: "Teams connect their own tools",
        accent: "through MCP servers and a setup wizard.",
        images: [
          { src: "/work/digma/mcp-server.webp", alt: "Dialog for adding an MCP server and choosing its tools", kind: "card" },
          { src: "/work/digma/wizard.webp", alt: "Setup wizard with a code snippet for an integration", kind: "card" },
        ],
      },
      {
        type: "results",
        label: "Outcomes",
        numbers: [
          { value: "~80%", label: "Enterprise adoption among the companies we pitched" },
          { value: "<2", label: "Days from idea to shipped feature, down from about 1.5 weeks" },
          { value: "12 → 1", label: "Versions of the button, down to one" },
          { value: "~10", label: "Support tickets a month, a sign of strong adoption" },
        ],
        text: "Digma was Product of the Day and Product of the Week on Product Hunt in its second launch. We tracked success in Mixpanel: around 80% of the enterprises we pitched adopted Digma, and support stayed at about 10 tickets a month. Digma was later acquired by JetBrains.",
      },
      {
        type: "experiments",
        label: "Proving the effect",
        heading: "How we knew *the design made the difference.*",
        text: "A number going up after a release isn't proof on its own. So for every change that mattered, I wrote down what we expected, how we'd check it with real developers, and what must not get worse.",
        items: [
          {
            title: "The design system",
            hypothesis: "If engineers build from one documented library, new features ship faster and look the same everywhere.",
            test: "Time from idea to shipped feature, before and after the design system, plus a survey with the engineers.",
            metric: "Days from idea to shipped feature.",
            guardrail: "Support tickets a month.",
            decision: "The design system became the base for every new feature: from about 1.5 weeks to under 2 days from idea to shipped.",
          },
          {
            title: "The shared issue card",
            hypothesis: "If every issue type uses one compact card, developers understand an issue faster in a narrow side panel.",
            test: "Usability tests with developers in the IDE, then Mixpanel on how often they opened an issue from the card.",
            metric: "Task success and issues opened from the card.",
            decision: "One shared issue card for all four issue types.",
          },
        ],
      },
      {
        type: "quote",
        quote:
          "He’s not just a designer - you get *a strategic partner, a systems thinker,* and someone who deeply cares about delivering meaningful experiences.",
        name: "Roni Dover",
        role: "CTO & Co-Founder, Digma",
        photo: "/people/roni-dover.jpg",
        link: "https://www.linkedin.com/in/ion-cazac/details/recommendations/",
      },
      {
        type: "text",
        label: "What I learned",
        heading: "Build it *with the engineers.*",
        body: [
          "A design system for developers only works if developers want to use it. Building it together with the engineers, in their tools and their language, mattered as much as the components.",
          "And a scalable, stable design system brings more value in the end than quick vibe-coded solutions with no consistency or brand behind them. Over time it let us deliver more stable, faster and better solutions.",
        ],
      },
    ],
  },
];

export function getCaseStudy(slug: string) {
  return caseStudies.find((study) => study.slug === slug);
}
