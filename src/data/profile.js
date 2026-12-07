// Single source for resume-backed content across the site.

export const profile = {
  name: "Aymen Ferchichi",
  title: "Technical Delivery Manager & UI/UX Lead",
  location: "Ariana, Tunisia",
  email: "aymenferchichi1305@gmail.com",
  githubUrl: "https://github.com/aymenferchichi",
  githubHandle: "aymenferchichi",
  summary:
    "Multidisciplinary technical lead and operations manager with 5+ years across full-stack development, team leadership, and digital project delivery, bridging technical execution and operational goals.",
  about: [
    "I set up agile workflows, manage team capacity, integrate AI/ML features into products, and handle client relations and escalations directly.",
    "As a co-founder I scaled a development team from 2 to 9 people and kept projects profitable, so I think about delivery as both an engineering and a business problem.",
  ],
  highlights: [
    { value: "5+", label: "Years across design, development, and delivery" },
    { value: "2 → 9", label: "Engineers hired and led as co-founder" },
    { value: "40%", label: "Shareholder in a web agency I ran" },
    { value: "3", label: "Working languages: English, French, Arabic" },
  ],
};

export const experience = [
  {
    slug: "cartriver",
    role: "E-Commerce Project Lead & Tech Consultant",
    company: "Cartriver LLC",
    location: "Florida, US · Remote",
    period: "Aug 2025 – May 2026",
    year: "2025",
    points: [
      "Led end-to-end delivery of a US e-commerce brand on Shopify, owning both the technical build and the branding.",
      "Lifted conversion through data-driven UX improvements and targeted marketing.",
      "Coordinated digital marketing, including ad creatives and social video for user acquisition.",
    ],
    tags: ["Shopify", "UX optimisation", "Brand", "Paid social"],
  },
  {
    slug: "sandlist",
    role: "Design & Development Team Lead",
    company: "Sandlist",
    location: "Marsa, Tunisia",
    period: "Jul 2024 – Jul 2025",
    year: "2024",
    points: [
      "Led the UI/UX design and development team and set up the task management process that kept delivery on time.",
      "Supervised execution and ensured clean Figma-to-HTML/CSS/JS handoffs.",
      "Coordinated WordPress sites and landing pages aligned with product direction and campaigns.",
    ],
    tags: ["Team lead", "Figma", "WordPress", "Delivery"],
  },
  {
    slug: "tunisianet",
    role: "Client Relations & Commercial Operations",
    company: "Tunisianet",
    location: "Ariana, Tunisia",
    period: "Jul 2024 – Jul 2025",
    year: "2024",
    points: [
      "Primary point of contact for escalations, dispute resolution, and account management.",
      "Worked with operations and sales to streamline fulfilment workflows, significantly reducing manual errors.",
      "Advised clients on product selection while keeping satisfaction and long-term relationships high.",
    ],
    tags: ["Client relations", "Escalations", "Operations"],
  },
  {
    slug: "sentidigital",
    role: "Web Developer & AI Integration Specialist",
    company: "Sentidigital",
    location: "Paris, France",
    period: "Jun 2023 – Aug 2023",
    year: "2023",
    points: [
      "Worked with the CEO and ML engineers to turn model outputs into actionable UI components.",
      "Implemented backend task orchestration for ML pipelines with Celery and Django endpoints.",
      "Integrated real-time user feedback and live model status reporting.",
    ],
    tags: ["Django", "Celery", "AI/ML", "React"],
  },
  {
    slug: "boujarra-it",
    role: "Technical Lead & Operations Manager",
    company: "Boujarra IT",
    location: "Galați, Romania",
    period: "Feb 2022 – Apr 2024",
    year: "2022",
    points: [
      "Team leader and 40% shareholder, owning agency operations, delivery, and capacity planning.",
      "Scaled the web team from 2 to 9 people, defining hiring priorities, onboarding, and internal KPIs.",
      "Introduced agile rituals, code reviews, and CI/CD pipelines for quality and delivery speed.",
      "Architected full-stack Django/React applications while keeping the project portfolio profitable.",
    ],
    tags: ["Co-founder", "Django", "React", "CI/CD", "Hiring"],
  },
  {
    slug: "freelance",
    role: "Freelance Web Developer & Designer",
    company: "Independent",
    location: "Tunisia",
    period: "Aug 2020 – Jan 2022",
    year: "2020",
    points: [
      "Delivered a portfolio of freelance web projects while completing a computer science degree.",
      "Built full-stack apps end to end: an exam scheduling platform, a developer social network, and a price comparator that scrapes Tunisian shops.",
    ],
    tags: ["Web design", "MERN", "Django", "Autonomy"],
    projectsAnchor: "freelance-projects",
  },
];

export const education = {
  degree: "Bachelor's Degree in Computer Science",
  school: "Higher Institute of Computer Science and Management, Kairouan",
  period: "2018 – 2021",
};

export const skillGroups = [
  {
    title: "Delivery & leadership",
    items: [
      "Operations & delivery management",
      "Agile / task management",
      "Team leadership & capacity planning",
      "Client escalations & relations",
    ],
  },
  {
    title: "Engineering",
    items: [
      "React.js, Node.js",
      "Django DRF, Python",
      "AWS & DevOps",
      "AI/ML pipeline integration",
      "PHP, WordPress, Shopify",
      "HTML5, CSS3, JavaScript",
    ],
  },
  {
    title: "Design & media",
    items: [
      "UI/UX & product design",
      "Figma handoff",
      "Graphic & motion design",
      "Video editing",
    ],
  },
];

export const stackItems = [
  "React",
  "Node.js",
  "Django DRF",
  "Python",
  "AWS",
  "Shopify",
  "WordPress",
  "Figma",
];

export const languages = [
  { name: "Arabic", level: "Native" },
  { name: "English", level: "Professional" },
  { name: "French", level: "Professional" },
];

const videoBase = (process.env.PUBLIC_URL || "") + "/videos";

// Builds from the freelance years, all public on GitHub. The walkthroughs were
// recorded locally from each repository, running on demo data.
export const freelanceProjects = [
  {
    id: "explan",
    repo: "exams-planification",
    title: "Explan",
    eyebrow: "Exam scheduling • Admin & supervisor apps",
    year: "2022",
    summary:
      "A platform that plans university exam sessions. Administrators build the week's timetable from exams, student groups, rooms, and supervisors; the API refuses double bookings and rooms too small for the group. Supervisors get their own app with their schedule and a complaint channel. Rebuilt in 2026 with a modern interface.",
    presents: [
      "Week planner with conflict and room-capacity checks on every session",
      "Admin app for exams, groups, rooms, and answering complaints",
      "Supervisor app with upcoming sessions and complaint replies",
    ],
    stack: ["React", "Tailwind CSS", "Node.js", "Express", "MongoDB", "JWT"],
    url: "https://github.com/aymenferchichi/exams-planification",
    video: `${videoBase}/explan.mp4`,
    poster: `${videoBase}/explan-poster.jpg`,
    duration: "1:07",
  },
  {
    id: "devconnector",
    repo: "dev-connector",
    title: "DevConnector",
    eyebrow: "Social network for developers",
    year: "2022",
    summary:
      "A community app where developers sign up, build a profile with their stack, experience, and education, browse other developers, and share posts with likes and comments. Rebuilt in 2026 with a modern dark interface.",
    presents: [
      "Searchable developer directory and public profile pages",
      "Sign-up, profile builder, and experience and education timelines",
      "Posts feed with likes, comment threads, and toast notifications",
    ],
    stack: ["React", "Redux", "Tailwind CSS", "Node.js", "Express", "MongoDB"],
    url: "https://github.com/aymenferchichi/dev-connector",
    video: `${videoBase}/devconnector.mp4`,
    poster: `${videoBase}/devconnector-poster.jpg`,
    duration: "1:19",
  },
  {
    id: "tpc",
    repo: "Rupuciite/tpc2",
    title: "TPC price comparator",
    eyebrow: "E-commerce • Web scraping",
    year: "2021",
    summary:
      "A Django price comparator for Tunisian electronics shops. Selenium scrapers collected the catalogues of Mytek, Scoop, and Wiki; fuzzy matching on model numbers and specs finds the same product in each shop, and visitors see every price side by side. Rebuilt in 2026 with a modern interface.",
    presents: [
      "Search, categories, and sorting by the biggest price gap",
      "Product pages comparing each shop's price, with the cheapest highlighted",
      "Favourites and a shopping list totalled at the cheapest shops",
    ],
    stack: ["Django", "Python", "Selenium", "RapidFuzz"],
    url: "https://github.com/Rupuciite/tpc2",
    video: `${videoBase}/tpc.mp4`,
    poster: `${videoBase}/tpc-poster.jpg`,
    duration: "1:02",
    note: "Prices in the demo are the shops' real prices, scraped in April 2021.",
  },
];

// Repositories behind this site.
export const siteRepos = [
  {
    name: "PORTFOLIO",
    title: "Interactive portfolio",
    description:
      "This site: React 19, a scroll-driven three.js road, Tailwind, and route-level code splitting.",
    url: "https://github.com/aymenferchichi/PORTFOLIO",
  },
  {
    name: "PORTFOLIO-BACK",
    title: "Portfolio API",
    description:
      "The Django REST API behind it: journey content, contact inquiries, and a custom admin dashboard.",
    url: "https://github.com/aymenferchichi/PORTFOLIO-BACK",
  },
];
