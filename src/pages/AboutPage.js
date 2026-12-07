import { ArrowUpRight, GraduationCap, Languages, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import {
  Eyebrow,
  Pill,
  Reveal,
  SectionHeading,
  Surface,
  primaryButtonClassName,
  secondaryButtonClassName,
} from "../components/SitePrimitives";
import {
  education,
  experience,
  languages,
  profile,
  skillGroups,
} from "../data/profile";

const process = [
  {
    title: "Discover",
    text: "Clarify the business goal, users, constraints, and delivery risks before solutions are defined.",
  },
  {
    title: "Plan",
    text: "Set up the workflow, capacity, and handoffs (Figma to code, API to UI) so the team can move without friction.",
  },
  {
    title: "Deliver",
    text: "Ship with code reviews, CI/CD, and direct client communication, so quality and timelines both hold.",
  },
];

function AboutPage() {
  return (
    <section className="space-y-10 pt-6 lg:space-y-14">
      <SectionHeading
        eyebrow="About"
        title="Technical delivery, UI/UX direction, and full-stack execution shaped by real operations."
        description={profile.summary}
      />

      <Reveal>
        <Surface className="overflow-hidden bg-[linear-gradient(180deg,rgba(255,255,255,0.92),rgba(255,255,255,0.72))]">
          <div className="space-y-7">
            <div className="space-y-4">
              <Eyebrow>Profile</Eyebrow>
              <h2 className="max-w-[18ch] font-display text-[clamp(2.2rem,4.2vw,3.8rem)] leading-[0.98] tracking-[-0.035em] text-sand-50">
                {profile.title}
              </h2>
              {profile.about.map((paragraph) => (
                <p
                  key={paragraph}
                  className="max-w-[60ch] text-[0.98rem] leading-7 text-sand-100"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {profile.highlights.map((item) => (
                <div
                  key={item.label}
                  className="rounded-[24px] border border-sand-200/24 bg-brand-300/12 p-5"
                >
                  <strong className="block font-display text-4xl tracking-[-0.04em] text-sand-50">
                    {item.value}
                  </strong>
                  <p className="m-0 mt-2 text-sm leading-6 text-sand-100">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-4">
              <Link className={primaryButtonClassName} to="/portfolio">
                Review selected work
              </Link>
              <Link className={secondaryButtonClassName} to="/contact">
                Talk through your project
              </Link>
            </div>
          </div>
        </Surface>
      </Reveal>

      <div className="grid gap-5 lg:grid-cols-3">
        {skillGroups.map((group, index) => (
          <Reveal key={group.title}>
            <Surface className="h-full">
              <Eyebrow>{group.title}</Eyebrow>
              <div className="mt-5 flex flex-wrap gap-2.5">
                {group.items.map((item) => (
                  <Pill key={item}>{item}</Pill>
                ))}
              </div>
            </Surface>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <Surface>
          <Eyebrow>Career path</Eyebrow>
          <ol className="m-0 mt-6 grid list-none gap-0 p-0">
            {experience.map((role) => (
              <li
                key={role.slug}
                className="grid gap-2 border-t border-sand-200/24 py-5 first:border-t-0 first:pt-0 last:pb-0 sm:grid-cols-[170px_minmax(0,1fr)] sm:gap-6"
              >
                <span className="text-sm leading-6 text-sand-100">
                  {role.period}
                </span>
                <div>
                  <h3 className="m-0 font-display text-xl tracking-[-0.03em] text-sand-50">
                    {role.role}
                  </h3>
                  <p className="m-0 mt-1 text-sm leading-6 text-sand-100">
                    {role.company} · {role.location}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Surface>
      </Reveal>

      <div className="grid gap-5 lg:grid-cols-3">
        <Reveal>
          <Surface className="h-full">
            <GraduationCap className="text-brand-100" size={28} />
            <Eyebrow className="mt-4">Education</Eyebrow>
            <h3 className="mt-3 font-display text-2xl leading-tight tracking-[-0.03em] text-sand-50">
              {education.degree}
            </h3>
            <p className="mt-3 text-base leading-7 text-sand-100">
              {education.school}
              <br />
              {education.period}
            </p>
          </Surface>
        </Reveal>
        <Reveal>
          <Surface className="h-full">
            <Languages className="text-brand-100" size={28} />
            <Eyebrow className="mt-4">Languages</Eyebrow>
            <ul className="m-0 mt-4 list-none space-y-3 p-0">
              {languages.map((language) => (
                <li
                  key={language.name}
                  className="flex items-center justify-between gap-4 border-b border-sand-200/24 pb-3 last:border-b-0"
                >
                  <span className="font-display text-xl text-sand-50">
                    {language.name}
                  </span>
                  <span className="text-sm text-sand-100">{language.level}</span>
                </li>
              ))}
            </ul>
          </Surface>
        </Reveal>
        <Reveal>
          <Surface className="h-full">
            <MapPin className="text-brand-100" size={28} />
            <Eyebrow className="mt-4">Based in</Eyebrow>
            <h3 className="mt-3 font-display text-2xl leading-tight tracking-[-0.03em] text-sand-50">
              {profile.location}
            </h3>
            <p className="mt-3 text-base leading-7 text-sand-100">
              Working remotely with teams in the US, France, Romania, and
              Tunisia.
            </p>
          </Surface>
        </Reveal>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {process.map((step, index) => (
          <Reveal key={step.title}>
            <Surface className="h-full">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-300/28 to-brand-100/18 font-display text-xl text-brand-100">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-5 font-display text-[1.75rem] leading-tight tracking-[-0.03em] text-sand-50">
                {step.title}
              </h3>
              <p className="mt-4 text-base leading-8 text-sand-100">
                {step.text}
              </p>
            </Surface>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <Surface className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-4">
            <Eyebrow>Approach</Eyebrow>
            <p className="max-w-[44ch] text-xl leading-9 text-sand-100">
              The goal is simple: clearer decisions, tighter execution, and a
              calmer final product.
            </p>
          </div>

          <Link
            className="inline-flex items-center gap-2 text-sm uppercase tracking-[0.18em] text-brand-100 transition hover:text-sand-50"
            to="/contact"
          >
            Start a conversation
            <ArrowUpRight size={16} />
          </Link>
        </Surface>
      </Reveal>
    </section>
  );
}

export default AboutPage;
