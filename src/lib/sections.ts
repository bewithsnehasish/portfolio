import { useEffect, useState } from "react";

// The sections of the home page, from top to bottom.
export const SECTIONS = ["intro", "about", "experience", "projects", "stack", "side-quests", "github", "contact"];

// The one in the middle of the screen.
export function useSection(active: boolean) {
  const [section, setSection] = useState(SECTIONS[0]);

  useEffect(() => {
    if (!active) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const middle = entries.find((entry) => entry.isIntersecting);
        if (middle) setSection(middle.target.id);
      },
      { rootMargin: "-45% 0px -55% 0px" },
    );
    for (const id of SECTIONS) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [active]);

  return section;
}
