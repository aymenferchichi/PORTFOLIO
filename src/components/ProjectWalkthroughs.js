import { useRef, useState } from "react";
import { Play } from "lucide-react";

const videoBase = process.env.PUBLIC_URL + "/videos";

export const projectWalkthroughs = [
  {
    id: "beez-it",
    title: "Beezit",
    eyebrow: "Logistics SaaS • Delivery operations",
    summary:
      "A delivery management platform for Tunisian e-commerce: parcel intake and tracking, supplier accounts, claims, stock, and courier finance in one back office.",
    highlights: [
      "Role-based dashboards for admins, suppliers, staff, and couriers",
      "Parcel lifecycle with history, manifests, and carrier sync",
      "Finance exports, stock per depot, and claim handling",
    ],
    stack: ["React", "Redux", "Django REST", "Celery", "Channels", "AWS"],
    video: `${videoBase}/beez-it.mp4`,
    poster: `${videoBase}/beez-it-poster.jpg`,
    duration: "1:48",
  },
  {
    id: "logistics",
    title: "FarEast Logistics",
    eyebrow: "Order management • Multi-carrier shipping",
    summary:
      "An order and fulfilment back office that pulls orders from marketplaces, ships them through several local carriers, and keeps products, stock, and exports in one place.",
    highlights: [
      "Marketplace order import with status workflow and activity logs",
      "Carrier integrations with tracking and bulk shipping",
      "Product catalogue, XML feed, and background exports with live progress",
    ],
    stack: ["Django", "Channels", "Celery", "PostgreSQL", "MongoDB", "Elasticsearch", "Docker"],
    video: `${videoBase}/logistics.mp4`,
    poster: `${videoBase}/logistics-poster.jpg`,
    duration: "1:39",
  },
  {
    id: "casaclass",
    title: "CasaClass",
    eyebrow: "Online school • Students, parents, teachers",
    summary:
      "An online school for children of the diaspora learning Arabic, the Quran, French, English, and maths. The tour covers the public site and every role: admins run the school, teachers teach and grade, students learn, and parents follow their children.",
    highlights: [
      "Public site with offers, program levels, a placement test, and contact",
      "Admin: users, students, classes, packs, payments, plans, teacher verification, finance, and support",
      "Teachers: lessons, timetable, resources, homework correction, tests, reports, messages, and a live whiteboard",
      "Students do homework and join the live board; parents follow plans, messages, and monthly reports",
    ],
    stack: ["React", "Django REST", "Channels", "Excalidraw", "PostgreSQL", "i18n"],
    // ?v= makes browsers fetch the re-recorded file instead of a cached copy.
    video: `${videoBase}/casaclass.mp4?v=3`,
    poster: `${videoBase}/casaclass-poster.jpg?v=3`,
    duration: "3:06",
  },
  {
    id: "theredzup",
    title: "The Redz Up",
    eyebrow: "E-commerce • Fashion and accessories",
    summary:
      "An online store for sneakers, watches, bags, and streetwear: curated home sections, filters, product pages with colours and sizes, a session cart, and checkout with order confirmation.",
    highlights: [
      "Home page driven by product flags: hot, new, latest drops, and sale",
      "Products with colours, per-size stock, galleries, and hover images",
      "Cart, wishlist, and guest checkout that updates stock per size",
    ],
    stack: ["React", "Redux", "Django REST", "PostgreSQL", "Celery", "AWS S3"],
    // ?v= makes browsers fetch the re-recorded file instead of a cached copy.
    video: `${videoBase}/theredzup.mp4?v=2`,
    poster: `${videoBase}/theredzup-poster.jpg?v=2`,
    duration: "0:50",
  },
];

// Figma design files, shown as narrated slideshows of their frames.
// They are 16:9 (aspect: "video") so the captions are not cropped.
export const designWalkthroughs = [
  {
    id: "post-moderne",
    title: "Post Moderne",
    eyebrow: "Hackathon • World Bank × La Poste Tunisienne",
    summary:
      "A family banking app designed with the Creativo team for a World Bank and La Poste Tunisienne hackathon. Parents manage a shared balance, members, and savings goals, and children get a space of their own.",
    highlights: [
      "Onboarding, a parent or child choice, and PIN sign-in",
      "Family balance, savings goals, and per-member permissions",
      "Transfers by RIB, history, statements, and the child's own space",
    ],
    stack: ["Figma", "Mobile app", "Prototype", "Fintech", "Team project"],
    video: `${videoBase}/post-moderne.mp4?v=4`,
    poster: `${videoBase}/post-moderne-poster.jpg?v=4`,
    duration: "0:37",
    aspect: "video",
  },
  {
    id: "offair",
    title: "OFF//AIR",
    eyebrow: "Game UI • Figma",
    summary:
      "The interface for a story-driven game about a pirate radio station: 20 screens from the title screen to the end-of-mission rewards.",
    highlights: [
      "Title, loading, and mode select: story broadcast, signal run, free tune",
      "Graphics, audio, gameplay, and accessibility settings",
      "Outfit editor, tutorial modals, pause menu, mission complete, rewards",
    ],
    stack: ["Figma", "Game UI", "Menus", "Accessibility", "Design system"],
    video: `${videoBase}/offair.mp4?v=4`,
    poster: `${videoBase}/offair-poster.jpg?v=4`,
    duration: "0:45",
    aspect: "video",
  },
  {
    id: "snack-attack",
    title: "Snack Attack",
    eyebrow: "Game UI • Figma",
    summary:
      "The HUD and match screens for a team brawler in a supermarket, where four food teams race to ten points.",
    highlights: [
      "In-game HUD with the match timer and live team scores",
      "Round won, match lost, and respawn countdown overlays",
      "Victory and defeat screens, and the round results board",
    ],
    stack: ["Figma", "Game UI", "HUD", "Match flow"],
    video: `${videoBase}/snack-attack.mp4?v=4`,
    poster: `${videoBase}/snack-attack-poster.jpg?v=4`,
    duration: "0:23",
    aspect: "video",
  },
];

export function WalkthroughVideo({ project }) {
  const videoRef = useRef(null);
  const [hasStarted, setHasStarted] = useState(false);
  const aspectClassName =
    project.aspect === "video" ? "aspect-video" : "aspect-[16/10]";

  const handlePlay = () => {
    setHasStarted(true);
    // The video element only exists after the click, so play on next tick.
    requestAnimationFrame(() => videoRef.current?.play());
  };

  return (
    <div
      className={`relative overflow-hidden rounded-[22px] border border-[#d7c6b3] bg-[#1d2a3d] shadow-[0_18px_48px_rgba(61,46,32,0.16)] ${aspectClassName}`}
    >
      {hasStarted ? (
        // Nothing is downloaded until the visitor asks for the video.
        <video
          ref={videoRef}
          className="block h-full w-full bg-[#f4ecde] object-cover"
          src={project.video}
          poster={project.poster}
          width="1440"
          height="900"
          playsInline
          muted
          controls
          autoPlay
          aria-label={`${project.title} walkthrough video`}
        />
      ) : (
        <button
          type="button"
          onClick={handlePlay}
          className="group absolute inset-0 block h-full w-full"
          aria-label={`Play the ${project.title} walkthrough (${project.duration})`}
        >
          <img
            className="block h-full w-full bg-[#f4ecde] object-cover"
            src={project.poster}
            alt=""
            width="1280"
            height="720"
            loading="lazy"
            decoding="async"
          />
          <span className="absolute inset-0 flex items-center justify-center bg-[linear-gradient(180deg,rgba(29,42,61,0.04),rgba(29,42,61,0.38))] transition group-hover:bg-[linear-gradient(180deg,rgba(29,42,61,0.1),rgba(29,42,61,0.48))]">
            <span className="inline-flex items-center gap-3 whitespace-nowrap rounded-full bg-white/92 py-2 pl-2 pr-4 text-[0.92rem] font-semibold text-[#6a543f] shadow-[0_14px_34px_rgba(29,42,61,0.25)] transition group-hover:-translate-y-0.5 sm:py-3 sm:pl-3 sm:pr-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-brand-200 to-brand-100 text-white">
                <Play size={18} fill="currentColor" />
              </span>
              <span className="hidden sm:inline">Watch walkthrough</span>
              <span className="text-[#9f8463]">{project.duration}</span>
            </span>
          </span>
        </button>
      )}
    </div>
  );
}

const liveDemosIntro =
  "Screen-recorded walkthroughs of production platforms, running on demo data so the real flows can be shown end to end.";

function ProjectWalkthroughs({
  id = "live-demos",
  heading = "LIVE DEMOS",
  intro = liveDemosIntro,
  items = projectWalkthroughs,
}) {
  if (items.length === 0) {
    return null;
  }

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-28 border-t border-[#e4d7c7] bg-white/50 px-5 py-10 sm:px-8 lg:px-12"
    >
      <div className="space-y-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <h2
            id={`${id}-title`}
            className="m-0 font-display text-[clamp(3rem,9vw,5.6rem)] leading-none tracking-[-0.08em] text-[#d0beaa]"
          >
            {heading}
          </h2>
          <p className="m-0 max-w-[46ch] text-[0.96rem] leading-8 text-[#7d6851] lg:text-right">
            {intro}
          </p>
        </div>

        <div className="grid gap-8">
          {items.map((project, index) => (
            <article
              key={project.id}
              className="grid gap-6 rounded-[30px] border border-[#d7c6b3] bg-[#f6eee2] p-5 shadow-[0_18px_48px_rgba(61,46,32,0.1)] sm:p-7 lg:grid-cols-[minmax(0,1.55fr)_minmax(260px,0.75fr)] lg:items-center"
            >
              <div className={index % 2 === 1 ? "lg:order-2" : undefined}>
                <WalkthroughVideo project={project} />
              </div>

              <div className="space-y-5">
                <p className="m-0 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-[#9f8463]">
                  {project.eyebrow}
                </p>
                <h3 className="m-0 font-display text-[clamp(2.3rem,4.6vw,3.6rem)] leading-[0.9] tracking-[-0.06em] text-[#6a543f]">
                  {project.title}
                </h3>
                <p className="m-0 text-[0.96rem] leading-8 text-[#7f6a53]">
                  {project.summary}
                </p>
                <ul className="m-0 space-y-2 pl-5 text-[0.92rem] leading-7 text-[#7f6a53]">
                  {project.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-2 pt-1">
                  {project.stack.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-[#d3c1ab] px-3 py-1 text-[0.64rem] uppercase tracking-[0.18em] text-[#876d51]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ProjectWalkthroughs;
