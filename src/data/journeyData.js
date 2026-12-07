import { buildApiUrl } from "../config/api";

const defaultRepeatCount = 1;
const journeyXPositions = [-4.8, 4.8];
const journeyHeights = [2.55, 2.7, 2.8, 2.8, 2.95];
const journeyStartDepth = 12;
const journeyDepthStep = 40;
const journeySetGap = 18;

export const finalJourneyEntry = {
  slug: "next-chapter",
  year: "Next",
  title: "The next chapter is more selective",
  eyebrow: "Technical delivery",
  subcategory: "experience",
  client_label: "Selected teams and clients",
  project_scope: "Web delivery, UI/UX direction, and technical coordination",
  outcome_highlight:
    "The next step is more focused work across product, delivery, and interface quality.",
  detail:
    "The next step is a more selective body of work built around technical delivery leadership, stronger case studies, and clearer proof across design and execution.",
  accent: "#f3d9a2",
  summary:
    "The final card points toward a more focused portfolio: better case studies, stronger delivery proof, and selected work that shows how design and execution connect.",
  focus: [
    "Detailed case studies with clearer problem, process, and outcome framing.",
    "Selective work across product interfaces, web delivery, and operational support.",
    "A portfolio that presents trust, clarity, and execution reliability more clearly.",
  ],
  deliverables: [
    "Case studies",
    "Delivery leadership",
    "Web execution",
  ],
};

// Mirrors backend migration 0005 so the road and case studies still render
// when the API is unreachable (offline, CORS, or a cold server).
export const fallbackJourneyEntries = [
  {
    slug: "freelance-foundation",
    year: "2020",
    title: "Freelance foundation",
    eyebrow: "Independent · Tunisia",
    subcategory: "experience",
    detail:
      "Delivered freelance websites and interfaces while completing a computer science degree, then moved into full-stack builds: an exam scheduling platform, a developer social network, and a price comparator that scrapes Tunisian shops.",
    summary:
      "Freelance work alongside university built the habits that still drive delivery today: autonomy, time management, and shipping for real clients.",
    client_label: "Freelance clients",
    project_scope: "Websites and full-stack web apps",
    outcome_highlight:
      "Ran a full freelance portfolio in parallel with a computer science degree.",
    focus: [
      "Responsive websites and landing pages for small businesses.",
      "End-to-end ownership from brief to deployment.",
      "Balancing client delivery with academic work.",
    ],
    deliverables: [
      "Explan exam planner",
      "DevConnector",
      "TPC price comparator",
    ],
    accent: "#e1b16f",
  },
  {
    slug: "boujarra-it",
    year: "2022",
    title: "Co-founding Boujarra IT",
    eyebrow: "Technical Lead & Operations Manager",
    subcategory: "experience",
    detail:
      "Co-founded and led a web agency as 40% shareholder, scaling the team from 2 to 9 engineers and owning delivery, hiring, and profitability.",
    summary:
      "Running an agency meant architecting Django and React platforms while also setting up hiring, KPIs, agile rituals, code reviews, and CI/CD.",
    client_label: "Boujarra IT · Galați, Romania",
    project_scope: "Agency operations, architecture, and team leadership",
    outcome_highlight:
      "Scaled the web team from 2 to 9 people while keeping the project portfolio profitable.",
    focus: [
      "Hiring priorities, onboarding, and internal KPIs for a growing team.",
      "Agile workflows, code reviews, and CI/CD pipelines.",
      "Full-stack Django/React architecture across client projects.",
    ],
    deliverables: ["Team scaling", "Delivery process", "Platform architecture"],
    accent: "#7db39e",
  },
  {
    slug: "sentidigital",
    year: "2023",
    title: "AI integration",
    eyebrow: "Web Developer & AI Integration Specialist",
    subcategory: "experience",
    detail:
      "Turned machine-learning outputs into usable product UI and built Celery task orchestration behind Django endpoints for ML pipelines.",
    summary:
      "Working directly with the CEO and ML engineers, the job was to make live models observable and useful inside a real product.",
    client_label: "Sentidigital · Paris, France",
    project_scope: "ML pipeline orchestration and product UI",
    outcome_highlight:
      "Shipped live model status reporting and real-time user feedback loops.",
    focus: [
      "UI components driven by model outputs.",
      "Celery-based orchestration for ML jobs.",
      "Real-time feedback and model status reporting.",
    ],
    deliverables: ["Django endpoints", "Celery pipelines", "Product UI"],
    accent: "#8db7d8",
  },
  {
    slug: "sandlist-tunisianet",
    year: "2024",
    title: "Team lead & client ops",
    eyebrow: "Sandlist · Tunisianet",
    subcategory: "experience",
    detail:
      "Led Sandlist's design and development team while handling client escalations and fulfilment workflows at Tunisianet.",
    summary:
      "Two parallel roles: running UI/UX and development delivery on one side, and owning client relationships and commercial operations on the other.",
    client_label: "Sandlist · Tunisianet",
    project_scope: "Team leadership, Figma handoff, and client operations",
    outcome_highlight:
      "Streamlined fulfilment workflows and significantly reduced manual errors.",
    focus: [
      "Task management that kept design and development on schedule.",
      "Clean Figma-to-HTML/CSS/JS handoffs and WordPress landing pages.",
      "Escalations, disputes, and long-term account management.",
    ],
    deliverables: ["Team leadership", "WordPress sites", "Client operations"],
    accent: "#d9a27a",
  },
  {
    slug: "cartriver",
    year: "2025",
    title: "US e-commerce launch",
    eyebrow: "E-Commerce Project Lead & Tech Consultant",
    subcategory: "experience",
    detail:
      "Led the end-to-end Shopify build and branding for a US e-commerce brand, then grew conversion with data-driven UX and paid social.",
    summary:
      "A remote engagement covering the full launch: platform, brand, UX optimisation, and the creatives that drove acquisition.",
    client_label: "Cartriver LLC · Florida, US",
    project_scope: "Shopify platform, branding, and growth",
    outcome_highlight:
      "Improved conversion through data-driven UX changes and targeted campaigns.",
    focus: [
      "Shopify implementation and brand identity.",
      "Conversion-focused UX iterations.",
      "Ad creatives and social video for acquisition.",
    ],
    deliverables: ["Shopify store", "Brand", "Ad creatives"],
    accent: "#c9a0dc",
  },
  {
    slug: "beezit-platform",
    year: "2022",
    title: "Beezit delivery platform",
    eyebrow: "Logistics SaaS",
    subcategory: "projects",
    detail:
      "Back office for a Tunisian delivery company: parcel tracking, supplier accounts, claims, stock per depot, and courier finance.",
    summary:
      "A role-based platform where admins, suppliers, staff, and couriers each get the tools they need, backed by Django REST, Celery, and Channels.",
    client_label: "Beezit",
    project_scope: "Full-stack platform: React, Redux, Django REST",
    outcome_highlight:
      "One back office for parcels, suppliers, claims, stock, and courier finance.",
    focus: [
      "Parcel lifecycle with history, manifests, and carrier sync.",
      "Role-based dashboards and finance exports.",
      "Async jobs and live updates with Celery and Channels.",
    ],
    deliverables: ["React dashboard", "Django REST API", "Carrier integrations"],
    accent: "#f2c14e",
  },
  {
    slug: "fareast-logistics",
    year: "2022",
    title: "FarEast Logistics",
    eyebrow: "Order management",
    subcategory: "projects",
    detail:
      "Order and fulfilment back office that imports marketplace orders, ships through several carriers, and runs exports in the background.",
    summary:
      "Built at Boujarra IT on Django with PostgreSQL, MongoDB, Elasticsearch, Celery, and websocket progress for long-running exports.",
    client_label: "Boujarra IT client",
    project_scope: "Django platform with search and async exports",
    outcome_highlight:
      "Multi-carrier shipping and marketplace imports in a single workflow.",
    focus: [
      "Marketplace order import with status workflow and logs.",
      "Carrier integrations with tracking and bulk shipping.",
      "Product catalogue, XML feed, and live export progress.",
    ],
    deliverables: ["Order workflow", "Carrier APIs", "Search & exports"],
    accent: "#6fa8dc",
  },
].map((entry, index) => ({ ...entry, display_order: index + 1 }));

// Short copy for the 3D road signs. The full `detail` is too long to read on
// a sign, so each stop gets a one-line title, a tagline that fits on two
// lines, and a footer plate. Keyed by slug so API data picks it up too.
const journeySignCopy = {
  "freelance-foundation": {
    title: "Freelance foundation",
    tagline: "Websites, then full-stack apps, alongside a CS degree",
    footer: "Independent · Tunisia",
  },
  "boujarra-it": {
    title: "Co-founded Boujarra IT",
    tagline: "Grew a web agency from 2 to 9 engineers as tech lead",
    footer: "Technical Lead & Operations · Romania",
  },
  sentidigital: {
    title: "AI integration",
    tagline: "Turned ML pipelines into product UI with Django and Celery",
    footer: "Sentidigital · Paris",
  },
  "sandlist-tunisianet": {
    title: "Team lead & client ops",
    tagline: "Ran design and dev delivery while owning client accounts",
    footer: "Sandlist · Tunisianet",
  },
  cartriver: {
    title: "US e-commerce launch",
    tagline: "Shopify build, brand and growth for a Florida store",
    footer: "Cartriver LLC · Project Lead",
  },
  "beezit-platform": {
    title: "Beezit delivery platform",
    tagline: "Parcels, couriers, claims and finance in one back office",
    footer: "Project · Logistics SaaS",
  },
  "fareast-logistics": {
    title: "FarEast Logistics",
    tagline: "Marketplace orders shipped through several carriers",
    footer: "Project · Order management",
  },
  "next-chapter": {
    title: "What's next",
    tagline: "Selective work in delivery leadership and UI/UX",
    footer: "Technical delivery · UI/UX",
  },
};

const signTaglineMaxLength = 60;

export function getJourneySignCopy(entry) {
  const copy = journeySignCopy[entry.slug];

  if (copy) {
    return copy;
  }

  // Unknown entries (added in the API later): first sentence, shortened.
  const firstSentence = (entry.detail || entry.summary || "").split(". ")[0];
  const tagline =
    firstSentence.length > signTaglineMaxLength
      ? `${firstSentence.slice(0, signTaglineMaxLength - 1).trimEnd()}…`
      : firstSentence;

  return {
    title: entry.title,
    tagline,
    footer: entry.eyebrow || "Journey stop",
  };
}

function normalizeJourneyEntry(entry, index) {
  return {
    slug: entry.slug,
    year: entry.year,
    title: entry.title,
    eyebrow: entry.eyebrow,
    subcategory: entry.subcategory || "experience",
    detail: entry.detail,
    summary: entry.summary,
    client_label: entry.client_label || "Selected client work",
    project_scope:
      entry.project_scope || "Interface design and front-end delivery",
    outcome_highlight: entry.outcome_highlight || entry.summary,
    focus: Array.isArray(entry.focus) ? entry.focus : [],
    deliverables: Array.isArray(entry.deliverables) ? entry.deliverables : [],
    accent: entry.accent || "#f0d6a4",
    display_order: entry.display_order ?? index + 1,
  };
}

function getSafeJourneyEntries(entries) {
  if (entries && entries.length > 0) {
    return entries.map(normalizeJourneyEntry);
  }

  return [];
}

const journeyRequestTimeoutMs = 5000;
let journeyRequest = null;

// Rendered immediately so pages never wait on the API to show content.
export function getFallbackJourneyEntries() {
  return getSafeJourneyEntries(fallbackJourneyEntries);
}

function journeyListKey(entries) {
  return entries
    .map((entry) => `${entry.slug}|${entry.title}|${entry.detail}|${entry.year}`)
    .join("\n");
}

export function isSameJourneyList(current, next) {
  return journeyListKey(current) === journeyListKey(next);
}

// One shared request per page load; pages reuse it instead of refetching.
export function fetchJourneyEntries() {
  const fallbackEntries = getFallbackJourneyEntries();

  if (typeof fetch !== "function") {
    return Promise.resolve(fallbackEntries);
  }

  if (!journeyRequest) {
    const controller =
      typeof AbortController === "function" ? new AbortController() : null;
    const timeoutId = controller
      ? setTimeout(() => controller.abort(), journeyRequestTimeoutMs)
      : null;

    journeyRequest = fetch(buildApiUrl("/journeys/"), {
      signal: controller?.signal,
    })
      .finally(() => clearTimeout(timeoutId))
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load journeys.");
        }

        return response.json();
      })
      .then((data) => {
        const entries = getSafeJourneyEntries(data);
        return entries.length > 0 ? entries : fallbackEntries;
      })
      .catch(() => {
        journeyRequest = null;
        return fallbackEntries;
      });
  }

  return journeyRequest;
}

export async function fetchJourneyEntry(slug) {
  if (slug === finalJourneyEntry.slug) {
    return finalJourneyEntry;
  }

  const entries = await fetchJourneyEntries();
  return entries.find((entry) => entry.slug === slug) ?? null;
}

export function buildJourneyMilestones(
  entries,
  repeatCount = defaultRepeatCount,
) {
  const safeEntries = getSafeJourneyEntries(entries);
  const setOffset = safeEntries.length * journeyDepthStep + journeySetGap;

  return Array.from({ length: repeatCount }, (_, setIndex) =>
    safeEntries.map((entry, entryIndex) => ({
      ...entry,
      id: `${setIndex}-${entry.slug}`,
      position: [
        journeyXPositions[entryIndex % journeyXPositions.length],
        journeyHeights[Math.min(entryIndex, journeyHeights.length - 1)],
        -(
          journeyStartDepth +
          entryIndex * journeyDepthStep +
          setIndex * setOffset
        ),
      ],
    })),
  ).flat();
}

export function buildFinalJourneyMilestone(milestones) {
  const furthestMilestoneDepth = milestones.length
    ? Math.max(
        ...milestones.map((milestone) => Math.abs(milestone.position[2])),
      )
    : journeyStartDepth;

  return {
    ...finalJourneyEntry,
    id: "final-destination",
    position: [0, 3.15, -(furthestMilestoneDepth + 58)],
  };
}

export function buildJourneyScene(entries, finalCardStopOffset = 1) {
  const safeEntries = getSafeJourneyEntries(entries);
  const milestones = buildJourneyMilestones(safeEntries);
  const finalMilestone = buildFinalJourneyMilestone(milestones);
  const allMilestones = [...milestones, finalMilestone];
  const furthestDepth = Math.max(
    ...allMilestones.map((milestone) => Math.abs(milestone.position[2])),
  );

  return {
    journeys: safeEntries,
    milestones,
    finalMilestone,
    allMilestones,
    roadTravelDistance: Math.max(furthestDepth - finalCardStopOffset, 0),
  };
}

export function calculateScrollRunway(
  roadTravelDistance,
  { isMobile = false } = {},
) {
  if (isMobile) {
    return Math.max(2400, Math.round(roadTravelDistance * 9.5));
  }

  return Math.max(3200, Math.round(roadTravelDistance * 14));
}

export function findJourneyEntry(slug, entries = []) {
  if (slug === finalJourneyEntry.slug) {
    return finalJourneyEntry;
  }

  const safeEntries = getSafeJourneyEntries(entries);
  return safeEntries.find((entry) => entry.slug === slug) ?? null;
}
