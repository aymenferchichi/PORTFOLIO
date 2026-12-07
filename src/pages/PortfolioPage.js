import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import GithubProjects from "../components/GithubProjects";
import ProjectWalkthroughs, {
  designWalkthroughs,
} from "../components/ProjectWalkthroughs";
import { profile, stackItems } from "../data/profile";

function PortfolioPage() {
  return (
    <section className="space-y-12 pt-5 lg:space-y-16">
      <div className="overflow-hidden rounded-[34px] border border-sand-200/40 bg-[#f5ede1] shadow-[0_28px_80px_rgba(42,34,24,0.08)]">
        <div className="grid gap-8 px-5 pt-8 sm:px-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(280px,0.9fr)] lg:items-end lg:px-12 lg:pt-10">
          <div className="space-y-6 pb-8 lg:pb-12">
            <p className="m-0 text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-[#9f8463]">
              Portfolio
            </p>
            <h1 className="m-0 max-w-[16ch] font-display text-[clamp(2.4rem,5.4vw,4.4rem)] leading-[0.95] tracking-[-0.055em] text-[#6a543f]">
              Platforms, interfaces, and the teams that ship them.
            </h1>
            <p className="m-0 max-w-[52ch] text-[1rem] leading-8 text-[#7d6851]">
              {profile.summary}
            </p>

            <dl className="m-0 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-[#dfcfbc] pt-6 sm:grid-cols-4">
              {profile.highlights.map((item) => (
                <div key={item.label}>
                  <dt className="font-display text-[1.9rem] leading-none tracking-[-0.05em] text-[#6a543f]">
                    {item.value}
                  </dt>
                  <dd className="m-0 mt-2 text-[0.82rem] leading-5 text-[#8a755e]">
                    {item.label}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-wrap gap-3 pt-1">
              <a
                className="inline-flex items-center gap-2 rounded-full bg-[#6a543f] px-5 py-2.5 text-[0.92rem] font-semibold text-white transition hover:bg-[#57442f]"
                href="#live-demos"
              >
                Watch the demos
              </a>
              <Link
                className="inline-flex items-center gap-2 rounded-full border border-[#cdb79d] bg-white/55 px-5 py-2.5 text-[0.92rem] font-medium text-[#6a543f] transition hover:bg-white/75"
                to="/contact"
              >
                Start a conversation
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[460px] self-end">
            <div className="absolute inset-x-8 bottom-0 top-16 rounded-full bg-[radial-gradient(circle,rgba(201,168,123,0.34),transparent_68%)] blur-3xl" />
            <img
              className="relative block h-auto w-full object-contain"
              src={process.env.PUBLIC_URL + "/photo.webp"}
              alt="Aymen Ferchichi portrait"
              width="570"
              height="570"
              fetchPriority="high"
              decoding="async"
            />
          </div>
        </div>

        <ProjectWalkthroughs />

        <ProjectWalkthroughs
          id="design-work"
          heading="DESIGN WORK"
          intro="Figma work: a hackathon fintech app and two game interfaces, shown frame by frame."
          items={designWalkthroughs}
        />

        <GithubProjects />

        <div className="border-t border-[#e4d7c7] bg-white/58 px-5 py-7 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="m-0 font-display text-[clamp(3.2rem,10vw,6.2rem)] leading-none tracking-[-0.08em] text-[#d0beaa]">
              SKILLS
            </h2>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-[1.02rem] font-medium tracking-[-0.02em] text-[#6f5b45] sm:text-[1.12rem]">
              {stackItems.map((item, index) => (
                <span key={item} className="inline-flex items-center gap-3">
                  <span>{item}</span>
                  {index < stackItems.length - 1 ? (
                    <span className="text-[#c4ad91]" aria-hidden="true">
                      /
                    </span>
                  ) : null}
                </span>
              ))}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}

export default PortfolioPage;
