// Everything about the person lives here, so pages never hardcode facts.

export const site = {
  name: "Snehasish Mandal",
  shortName: "Snehasish",
  // Other names people search for me by: nickname, handle and brand.
  aliases: ["Sneh", "Sneh Mandal", "Snehasish", "bewithsnehasish", "snehonweb"],
  role: "Software Development Engineer",
  title: "Snehasish Mandal (Sneh) - SDE at Optmyzr",
  company: "Optmyzr",
  location: "Hyderabad, India",
  email: "mandalsneh97@gmail.com",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://snehonweb.tech",
  description:
    "Snehasish Mandal (also known as Sneh) is a full-stack software engineer in Hyderabad, India. He builds web products with React, Next.js, TypeScript and C#/.NET, and works comfortably on Linux, Docker and CI/CD.",
  keywords: [
    "Snehasish Mandal",
    "Sneh",
    "Sneh Mandal",
    "Sneh Optmyzr",
    "Optmyzr SDE",
    "SDE at Optmyzr",
    "Snehasish Optmyzr",
    "Snehasish",
    "snehonweb",
    "snehonweb.tech",
    "bewithsnehasish",
    "software engineer",
    "full stack developer",
    "React developer",
    "Next.js developer",
    "TypeScript",
    "C# .NET",
    "Hyderabad",
    "India",
    "Optmyzr",
    "portfolio",
  ],
  github: "https://github.com/bewithsnehasish",
  githubHandle: "bewithsnehasish",
  githubWork: "https://github.com/opt-sneh",
  githubWorkHandle: "opt-sneh",
  linkedin: "https://www.linkedin.com/in/snehasishmandal-dev/",
  x: "https://x.com/bewithsnehasish",
  xHandle: "bewithsnehasish",
};

export type StackGroup = { label: string; items: string[] };

export const stack: StackGroup[] = [
  {
    label: "Languages",
    items: ["TypeScript", "JavaScript", "C#", "Python", "Java", "C++", "SQL"],
  },
  {
    label: "Frontend",
    items: ["React", "Next.js", "Tailwind CSS", "Redux Toolkit", "Material-UI", "shadcn/ui"],
  },
  {
    label: "Backend",
    items: ["Node.js", "Express", ".NET", "REST APIs", "JWT"],
  },
  {
    label: "Data",
    items: ["PostgreSQL", "MongoDB", "Supabase"],
  },
  {
    label: "Tools",
    items: [
      "Docker",
      "Nginx",
      "Git",
      "GitHub Actions",
      "CI/CD",
      "AWS",
      "Arch Linux",
      "i3",
      "Neovim",
    ],
  },
];

// A headline is the one line shown while an entry is closed.
export const experience = [
  {
    role: "Software Development Engineer",
    company: "Optmyzr",
    kind: "Current",
    location: "Hyderabad, India",
    period: "Mar 2026 - present",
    logo: "/logos/optmyzr.png",
    points: [
      "Work across a React, Redux and Material-UI frontend and a C#/.NET backend: fix production bugs wherever they sit and build features on the Google, Meta and Microsoft Ads APIs, including a competitor auction insights view.",
      "Migrated a large React frontend from Webpack to Rspack, cutting CI build time by about 75% and build memory by about 70%.",
      "Contributed to an AI assistant for ad managers.",
      "Joined as an SDE Intern in March 2026 and moved up to SDE.",
    ],
  },
  {
    role: "Software Engineer Intern",
    company: "Lovely Professional University",
    kind: "Internship",
    logo: "/logos/lpu.png",
    location: "Jalandhar, India",
    period: "Aug 2025 - Mar 2026",
    headline: "Built the whole frontend of LPU Live, used by 40,000+ people in its first month.",
    points: [
      "Rebuilt LPU Live (lpulive.lpu.in), the campus real-time chat app, with Mayank Kumar Gupta. I built the complete Next.js frontend, and 40,000+ students and staff used it within a month of launch.",
      "Deployed and ran it on bare-metal Linux servers with Docker, Nginx and self-hosted object storage.",
    ],
  },
  {
    role: "Freelance Web Developer",
    company: "Grad Globe",
    kind: "Freelance",
    logo: "/logos/gradglobe.png",
    location: "Remote",
    period: "Jul 2025 - Jan 2026",
    headline: "Built and launched the full website for a study-abroad consultancy.",
    points: [
      "Built and launched the full website for a study-abroad consultancy: Next.js frontend, Django backend, student registration flow, and the build and deploy pipeline.",
      "Kept shipping features and fixes after launch as the client needed them.",
    ],
  },
  {
    role: "Technical Team Member",
    company: "YouthVibe, LPU",
    kind: "Part-time",
    logo: "/logos/lpu.png",
    location: "Phagwara, India",
    period: "Jan 2024 - Jul 2025",
    points: [
      "Helped build and run the website for a university-wide capture the flag contest with 200+ participants, and monitored it live during the event.",
      "Ran several technical events during the fest, including a DSA round.",
    ],
  },
  {
    role: "Organising Team",
    company: "Concoction 2024 DYC",
    kind: "Volunteer",
    logo: "/logos/lpu.png",
    location: "Lovely Professional University",
    period: "2024",
    points: ["Web development and problem solving for LPU's mega tech fest."],
  },
];

export const education = {
  school: "Lovely Professional University",
  place: "Jalandhar, Punjab",
  degree: "B.Tech, Computer Science and Engineering",
  detail: "8.2 CGPA",
  period: "2023 - 2027",
};

// The "side quests" on the home page, and the highlights on the resume.
export const highlights = [
  {
    title: "Top 7 of 150 teams",
    detail: "Byte-Bash Hackathon, Lovely Professional University.",
    note: "143 teams later",
  },
  {
    title: "Top 10 of 134 teams",
    detail: "GearUp Season 3, LPU's internal round for Smart India Hackathon 2024.",
    note: "36 hours. worth it",
  },
  {
    title: "CTF mentor & moderator",
    detail: "Helped run a capture the flag contest with 200+ participants.",
    note: "i knew where the flag was",
  },
  {
    title: "First rank, regional debate",
    detail: "Kendriya Vidyalaya Sangathan debate competition.",
    note: "good luck in code review",
  },
  {
    title: "Second runner-up, debate",
    detail: "Department of Literature and Speaking Skills, LPU.",
    note: "still arguing about this one",
  },
];

// Picked by hand, because the newest ones are rarely the most interesting.
export const pullRequests = [
  {
    title: "Reconnects, a stall watchdog and one-line installers",
    repository: "ayushshukla8920/autoRDP",
    number: 1,
  },
  {
    title: "Responsive pages and a tidier sitemap for search",
    repository: "bewithsnehasish/GradGlobe",
    number: 6,
  },
  {
    title: "An endpoint that lists a user's passkeys",
    repository: "Ba3a-G/UniAuth",
    number: 3,
  },
];
