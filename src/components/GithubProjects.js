import { ArrowUpRight } from "lucide-react";
import { freelanceProjects, profile, siteRepos } from "../data/profile";
import { WalkthroughVideo } from "./ProjectWalkthroughs";

// Lucide 1.x ships no brand icons, so the GitHub mark is inlined.
export function Github({ size = 16, className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

const tagClassName =
  "rounded-full border border-[#d3c1ab] px-3 py-1 text-[0.62rem] uppercase tracking-[0.16em] text-[#876d51]";

export function FreelanceProjectCard({ project, reverse = false }) {
  return (
    <article className="grid gap-6 rounded-[30px] border border-[#d7c6b3] bg-[#f6eee2] p-5 shadow-[0_18px_48px_rgba(61,46,32,0.1)] sm:p-7 lg:grid-cols-[minmax(0,1.4fr)_minmax(260px,0.9fr)] lg:items-center">
      <div className={reverse ? "lg:order-2" : undefined}>
        <WalkthroughVideo project={project} />
        {project.note ? (
          <p className="m-0 mt-3 text-[0.78rem] leading-6 text-[#9f8463]">
            {project.note}
          </p>
        ) : null}
      </div>

      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <p className="m-0 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-[#9f8463]">
            {project.eyebrow}
          </p>
          <span className="text-[0.72rem] uppercase tracking-[0.18em] text-[#9f8463]">
            {project.year}
          </span>
        </div>
        <h3 className="m-0 font-display text-[clamp(2.2rem,4.4vw,3.4rem)] leading-[0.9] tracking-[-0.06em] text-[#6a543f]">
          {project.title}
        </h3>
        <p className="m-0 text-[0.96rem] leading-8 text-[#7f6a53]">
          {project.summary}
        </p>
        <div>
          <p className="m-0 mb-2 text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-[#9f8463]">
            What it shows
          </p>
          <ul className="m-0 space-y-1.5 pl-5 text-[0.92rem] leading-7 text-[#7f6a53]">
            {project.presents.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="flex flex-wrap gap-2">
          {project.stack.map((item) => (
            <span key={item} className={tagClassName}>
              {item}
            </span>
          ))}
        </div>
        <a
          className="inline-flex items-center gap-2 rounded-full border border-[#cdb79d] bg-white/60 px-4 py-2 font-mono text-[0.8rem] text-[#6a543f] transition hover:bg-white/90"
          href={project.url}
          target="_blank"
          rel="noreferrer"
        >
          <Github size={15} />
          {project.repo}
          <ArrowUpRight size={15} />
        </a>
      </div>
    </article>
  );
}

function GithubProjects() {
  return (
    <section
      id="freelance-projects"
      className="scroll-mt-28 border-t border-[#e4d7c7] bg-white/42 px-5 py-10 sm:px-8 lg:px-12"
      aria-labelledby="freelance-projects-title"
    >
      <div className="space-y-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <p className="m-0 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-[#9f8463]">
              Freelance years • 2020 – 2022
            </p>
            <h2
              id="freelance-projects-title"
              className="m-0 font-display text-[clamp(3rem,9vw,5.6rem)] leading-none tracking-[-0.08em] text-[#d0beaa]"
            >
              FREELANCE BUILDS
            </h2>
          </div>
          <div className="space-y-4 lg:max-w-[44ch] lg:text-right">
            <p className="m-0 text-[0.96rem] leading-8 text-[#7d6851]">
              Full-stack projects I designed and built on my own, all open on
              GitHub. Each walkthrough was recorded from the repository running
              locally on demo data.
            </p>
            <a
              className="inline-flex items-center gap-2 rounded-full border border-[#cdb79d] bg-white/55 px-5 py-2.5 text-[0.92rem] font-medium text-[#6a543f] transition hover:bg-white/80"
              href={profile.githubUrl}
              target="_blank"
              rel="noreferrer"
            >
              <Github size={16} />
              github.com/{profile.githubHandle}
              <ArrowUpRight size={16} />
            </a>
          </div>
        </div>

        <div className="grid gap-8">
          {freelanceProjects.map((project, index) => (
            <FreelanceProjectCard
              key={project.id}
              project={project}
              reverse={index % 2 === 1}
            />
          ))}
        </div>

        <div className="space-y-4 pt-2">
          <p className="m-0 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-[#9f8463]">
            Also on GitHub: the code behind this site
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            {siteRepos.map((repo) => (
              <a
                key={repo.name}
                className="group flex items-start justify-between gap-4 rounded-[22px] border border-[#dcccb8] bg-[#f8f1e7] p-5 transition hover:-translate-y-0.5 hover:shadow-[0_16px_32px_rgba(61,46,32,0.08)]"
                href={repo.url}
                target="_blank"
                rel="noreferrer"
              >
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-2 font-mono text-[0.78rem] text-[#9f8463]">
                    <Github size={14} />
                    {repo.name}
                  </span>
                  <h3 className="m-0 font-display text-[1.4rem] leading-none tracking-[-0.04em] text-[#6a543f]">
                    {repo.title}
                  </h3>
                  <p className="m-0 text-[0.9rem] leading-7 text-[#7f6a53]">
                    {repo.description}
                  </p>
                </div>
                <ArrowUpRight
                  size={18}
                  className="mt-1 shrink-0 text-[#8b6f50] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default GithubProjects;
