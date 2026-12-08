// Data model — §2 of the spec. Single source of truth for the section.

export type RevealType = "pop" | "wipe" | "editorial" | "scan";

export interface Service {
  id: string;
  index: number; // 0-based
  number: string; // "01"
  title: string;
  description: string;
  media: {
    type: "image" | "video";
    src: string;
    poster?: string;
    alt: string;
  };
  reveal: RevealType;
  detail: {
    points: string[]; // 2–3 bullets, shown when click-expanded
    ctaLabel: string;
    ctaHref: string;
  };
  // decorative signatures — OFF by default (§9). Flip to A/B.
  fx?: { particles?: boolean; streaks?: boolean; glow?: boolean; genDot?: boolean };
}

// Each row has its own illustration in a shared flat-editorial style (the brand
// asset from Figma; the other three generated to match via Higgsfield).
export const SERVICES: Service[] = [
  {
    id: "brand",
    index: 0,
    number: "01",
    title: "Brand",
    description:
      "Identity systems with a spine — logo, type, and voice that hold together from a business card to a billboard.",
    media: { type: "image", src: "/brand-illustration.png", alt: "Illustration of a basketball player mid-dribble" },
    reveal: "pop",
    detail: {
      points: [
        "Logo, wordmark & full mark system",
        "Type scale, palette & usage rules",
        "Brand guidelines you can actually hand off",
      ],
      ctaLabel: "Start a project",
      ctaHref: "#contact",
    },
  },
  {
    id: "campaign",
    index: 1,
    number: "02",
    title: "Campaign",
    description:
      "Launch-ready campaign concepts that travel across channels without losing their edge or their message.",
    media: {
      type: "video",
      src: "/campaign.mp4",
      poster: "/campaign-illustration.png",
      alt: "Animated illustration of a figure launching a campaign with a megaphone",
    },
    reveal: "wipe",
    detail: {
      points: [
        "Concept, key art & messaging spine",
        "Channel-native cutdowns & sizes",
        "Rollout calendar & asset kit",
      ],
      ctaLabel: "Start a project",
      ctaHref: "#contact",
    },
  },
  {
    id: "content",
    index: 2,
    number: "03",
    title: "Content",
    description:
      "Editorial content that earns attention — art direction, copy, and cadence tuned to how people actually scroll.",
    media: { type: "image", src: "/content-illustration.png", alt: "Illustration of a content creator filming on a phone gimbal" },
    reveal: "editorial",
    detail: {
      points: [
        "Art direction & shot lists",
        "Copy, captions & narrative arcs",
        "A repeatable publishing rhythm",
      ],
      ctaLabel: "Start a project",
      ctaHref: "#contact",
    },
  },
  {
    id: "ai-design",
    index: 3,
    number: "04",
    title: "AI design",
    description:
      "Generative pipelines that keep the taste human — bespoke tooling that speeds the work without flattening it.",
    media: {
      type: "video",
      src: "/ai-design.mp4",
      poster: "/ai-design-illustration.png",
      alt: "Animated illustration of a designer at a laptop with generative AI sparkles",
    },
    reveal: "scan",
    detail: {
      points: [
        "Custom generative pipelines",
        "Model-assisted iteration & variants",
        "Human-in-the-loop quality gates",
      ],
      ctaLabel: "Start a project",
      ctaHref: "#contact",
    },
  },
];
