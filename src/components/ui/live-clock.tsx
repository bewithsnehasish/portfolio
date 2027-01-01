"use client";

import { useEffect, useState } from "react";

// A guess at what I am doing, from the hour and the day in Hyderabad.
function mood(hour: number, weekend: boolean) {
  if (hour < 8) return "asleep";
  if (hour >= 19) return "in neovim";
  if (weekend) return "touching grass";
  return hour < 10 ? "waking up" : "at work";
}

// Local time in Hyderabad (IST). Starts as a placeholder so hydration matches.
export function LiveClock() {
  const [now, setNow] = useState(["--:--", "busy"]);

  useEffect(() => {
    const time = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    const tick = () => {
      const d = new Date();
      const ist = new Date(d.getTime() + 330 * 60_000); // read with the UTC getters
      const weekend = ist.getUTCDay() % 6 === 0;
      setNow([time.format(d), mood(ist.getUTCHours(), weekend)]);
    };
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  const [clock, doing] = now;
  return (
    <span>
      it&apos;s <span className="text-ink">{clock}</span> in Hyderabad. {doing}?
    </span>
  );
}
