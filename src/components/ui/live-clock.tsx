"use client";

import { useEffect, useState } from "react";

// Local time in Hyderabad (IST). Starts as a placeholder so hydration matches.
export function LiveClock() {
  const [now, setNow] = useState<string | null>(null);

  useEffect(() => {
    const time = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    const day = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      weekday: "long",
    });
    const tick = () => {
      const d = new Date();
      setNow(`${time.format(d)} · ${day.format(d).toLowerCase()} // ist`);
    };
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  return <span suppressHydrationWarning>{now ?? "--:-- · ist"}</span>;
}
