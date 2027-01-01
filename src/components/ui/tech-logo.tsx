// Which drawing in public/logos/tech.svg belongs to which technology. They live in one
// file the browser can cache, and take the colour of the text around them.
const LOGOS: Record<string, string> = {
  TypeScript: "typescript",
  JavaScript: "javascript",
  "C#": "csharp",
  Python: "python",
  Java: "openjdk",
  "C++": "cplusplus",
  SQL: "database",
  React: "react",
  "Next.js": "nextjs",
  "Tailwind CSS": "tailwindcss",
  "Redux Toolkit": "redux",
  "Material-UI": "mui",
  "shadcn/ui": "shadcnui",
  "Node.js": "node",
  Express: "express",
  ".NET": "code",
  "REST APIs": "braces",
  JWT: "jsonwebtokens",
  PostgreSQL: "postgresql",
  MongoDB: "mongodb",
  Supabase: "supabase",
  Docker: "docker",
  Nginx: "nginx",
  Git: "git",
  "GitHub Actions": "githubactions",
  "CI/CD": "loop",
  AWS: "cloud",
  "Arch Linux": "archlinux",
  i3: "i3",
  Neovim: "neovim",
  "Windows 11": "window",
  komorebi: "tiles",
  "VS Code": "code",
  "Git + GitHub Actions": "git",
  "AWS Amplify": "cloud",
  "PowerShell 7": "terminal",
  "C# / .NET": "csharp",
  "Object storage": "database",
};

export function TechLogo({ name, className = "" }: { name: string; className?: string }) {
  if (!LOGOS[name]) return null;
  return (
    <svg aria-hidden className={`shrink-0 text-accent ${className}`}>
      <use href={`/logos/tech.svg#${LOGOS[name]}`} />
    </svg>
  );
}
