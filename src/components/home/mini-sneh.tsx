"use client";

import { useEffect, useRef, useState, type PointerEvent as Press } from "react";
import { journey, type News } from "@/lib/sneh";
import { play } from "@/lib/sound";

type Stop = {
  id: string;
  line: string; // what he says the first time he gets there
  habit: "stand" | "sit" | "type" | "headstand";
  along: number; // where on the heading's line: 0 next to the word, 1 at the far end
  by: "jump" | "fly" | "rope"; // how he comes down to it; on the way up he always flies
};

const STOPS: Stop[] = [
  { id: "intro", line: "scroll, i'll follow. or pick me up!", habit: "stand", along: 1, by: "fly" },
  { id: "about", line: "this is the long version.", habit: "stand", along: 0.9, by: "jump" },
  { id: "experience", line: "the day job.", habit: "sit", along: 0.45, by: "jump" },
  { id: "projects", line: "i helped. a little.", habit: "type", along: 1, by: "fly" },
  { id: "stack", line: "poke these. some talk back.", habit: "sit", along: 0.7, by: "fly" },
  { id: "side-quests", line: "look, no hands! ok, two hands.", habit: "headstand", along: 1, by: "jump" },
  { id: "github", line: "so many tiny squares.", habit: "sit", along: 0, by: "rope" },
  { id: "contact", line: "go on, say hi!", habit: "stand", along: 1, by: "fly" },
];

type Mode =
  | "hidden"
  | "idle"
  | "asleep"
  | ("crouch" | "fly" | "land") // on his way to the next section
  | ("giggle" | "shoe" | "slip" | "down" | "up") // poked
  | ("held" | "toss") // picked up and thrown
  | "cheer";

// He reacts to where he is poked, like a certain talking cat.
const LINES = {
  down: ["ow! man down.", "segmentation fault.", "i felt that in production."],
  up: ["ok. i'm fine.", "back online.", "have you tried the email button?"],
  belly: ["hehe, that tickles!", "stop, stop! haha.", "careful, i'm made of clay."],
  shoes: ["ow! not the shoes.", "hey, these are new."],
  asleep: ["five more minutes..."],
  awake: ["i wasn't sleeping!", "huh? i'm up.", "just resting my eyes."],
  held: ["hey! put me down.", "ooh, nice view up here.", "you know i can fly, right?"],
  thrown: ["again! again!", "i meant to do that.", "10/10 landing."],
};

// What he makes of the things the mouse rests on. He says each one once.
const REMARKS: [selector: string, line: string][] = [
  ["[aria-label='Say hi to Sneh']", "that's me, but taller."],
  ["[data-ribbon]", "messy in, simple out."],
  ["[data-journey]", "i've lived in all of these."],
  ["a[href='/projects/lpu-live']", "click it. good story."],
  ["#github [role='img']", "the gaps? i was busy."],
  ["a[href='/resume']", "one page. i counted."],
  ["a[href^='mailto:']", "do it. say hi!"],
  ["a[href*='linkedin.com']", "yes! let's connect."],
];

// And of the things the visitor does.
const NEWS: Record<News, string> = {
  copied: "got it! now say hi.",
  light: "ah! my eyes!",
  dark: "much better.",
  sound: "finally, some music!",
  quiet: "ok. shh.",
  back: "you came back!",
};

const NAP = 20_000; // how long the page has to be quiet before he dozes off

const COLUMN = 860; // the page column's width
const LEGS = 15; // where the knees and feet start in a pose
// What follows the pose in his list of springs.
const [TURN, GAZE_X, GAZE_Y, TILT, TALL, SEAT, TOPSY, SWING, LAPTOP] = [27, 28, 29, 30, 31, 32, 33, 34, 35];
const HIPS = 0.47; // how high he sits, in the figure's own units
const GRIP = 2.05; // how high his hands reach on the rope
const DASH = 13; // one dash and gap of the trail behind him, in pixels
// The last part of each trip, when he is getting into position to land.
const FINAL = { drop: 0.6, jump: 0.6, rope: 0.86, fly: 0.84 };

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const ease = (u: number) => u * u * (3 - 2 * u);

// Knees and feet while he sits. Each foot hangs from its knee like a pendulum.
function dangle(angles: [number, number]) {
  const foot = (side: number, angle: number) => [
    side * 0.15,
    0.56 - 0.42 * Math.cos(angle),
    0.3 + 0.42 * Math.sin(angle),
  ];
  return [-0.13, 0.56, 0.3, 0.13, 0.56, 0.3, ...foot(-1, angles[0]), ...foot(1, angles[1])];
}

// A small clay version of Sneh. He drops in, says hi, then follows the page from
// section to section, where the dashed line after each heading is his bench. He can
// be poked, carried and thrown, and has opinions about what the visitor does.
// Decorative, so screen readers skip him.
export function MiniSneh() {
  const [words, setWords] = useState({ text: "", count: 0 });
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const ledge = useRef<HTMLSpanElement>(null);
  const rope = useRef<HTMLSpanElement>(null);
  const trail = useRef<SVGPathElement>(null);
  const dust = useRef<HTMLSpanElement>(null);
  const stars = useRef<HTMLSpanElement>(null);
  const poke = useRef<(height: number) => void>(() => {});
  const carry = useRef<(event: Press<HTMLElement>) => void>(() => {});

  useEffect(() => {
    let gone = false;
    let quiet = 0;
    let hushed = 0; // when his last line will be gone
    let leave = () => {};

    const say = (text: string) => {
      hushed = text ? performance.now() + 2800 : 0;
      setWords((last) => ({ text, count: last.count + 1 }));
      window.clearTimeout(quiet);
      quiet = window.setTimeout(() => setWords((last) => ({ ...last, text: "" })), 2800);
    };

    async function arrive() {
      const kit = await import("@/lib/figure");
      if (gone || !root.current || !canvas.current) return;
      const draw = await kit.createFigure(canvas.current);
      if (gone || !draw) return;
      leave = bringToLife(draw, kit);
    }

    function bringToLife(
      draw: NonNullable<Awaited<ReturnType<typeof import("@/lib/figure").createFigure>>>,
      { POSES, createCape }: typeof import("@/lib/figure"),
    ) {
      const cape = createCape();
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const spoken = new Set<number>();
      const now = [...POSES.fly, 0, 0, 0, 0, 1, 0, 0, 0, 0];
      const speed = now.map(() => 0);
      const at = { x: 0, y: 0 };
      const from = { x: 0, y: 0 };
      let mouse: { x: number; y: number } | null = null;
      let mode: Mode = "hidden";
      let goal = 0;
      let since = 0; // when the current mode began
      let flight = {
        by: "drop" as "drop" | Stop["by"],
        time: 700,
        ...{ arc: 0, flip: 0, twirl: 0 }, // for a jump
        ...{ bends: [] as number[], bend: 0, onward: false }, // for flying
      };
      let bank = 0; // how far he leans into the direction he flies
      let pull = 0; // how far the moving page drags him along, in pixels
      const heading = { x: 0, y: 0 }; // his speed while flying, in pixels a second
      const flown: { x: number; y: number; length: number }[] = []; // his path, for the trail
      let topple = 1; // which way round he goes into a headstand
      let pressed: { x: number; y: number } | null = null; // where the pointer took hold of him
      const grip = { x: 0, y: 0 }; // and where it is now, on the screen
      const toss = { x: 0, y: 0 }; // how fast he is carried or thrown, in pixels a second
      let shelves: { left: number; right: number; y: number }[] = []; // what he can land on
      let away = false; // somewhere he was dropped, so he has to fly home
      let sway = 0; // how far he swings or tumbles
      let swaySpeed = 0;
      let squintUntil = 0;
      let remarkTimer = 0;
      const remarked = new Set<string>();
      let waveUntil = 0;
      let stirred = 0; // the last time the visitor did something
      let drawn = 0;
      let blinkAt = -1000;
      let pokes = 0; // in a row
      let pokedAt = 0;
      const turns = { down: 0, up: 0, belly: 0, shoes: 0, asleep: 0, awake: 0, held: 0, thrown: 0 };
      let frame = 0;
      let last = 0;
      let slow = 0;

      const wide = () => document.documentElement.clientWidth >= 1280;
      const figure = () => (wide() ? 176 : 100);
      const unit = () => figure() / 2.9; // one of the figure's own units, in pixels

      // His spot in a section, measured from the top of the page. Side 1 faces left.
      function spot(stop: number) {
        const section = document.getElementById(STOPS[stop].id);
        const box = section?.getBoundingClientRect();
        if (!section || !box) return null;
        const page = document.documentElement.clientWidth;
        const top = box.top + window.scrollY;
        if (stop === 0) {
          const margin = (page - COLUMN) / 2;
          return { x: page / 2 + COLUMN / 2 + Math.min(margin / 2, 120), y: top + 260, side: 1 };
        }
        // He greets phones from the line above "about", where the first screen ends,
        // and says goodbye from the line that ends the last section.
        const last = stop === STOPS.length - 1;
        if (last || (stop === 1 && !wide())) {
          return { x: box.right - (wide() ? 90 : 45), y: last ? top + box.height : top, side: 1 };
        }
        const bench = section.querySelector("[data-bench]")?.getBoundingClientRect();
        if (!bench) return null;
        const { along } = STOPS[stop];
        const room = figure() * 0.2;
        return {
          x: bench.left + room + along * Math.max(0, bench.width - 2 * room),
          y: bench.bottom + window.scrollY,
          side: along < 0.5 ? -1 : 1,
        };
      }

      // The last section whose spot is comfortably on screen. At the very top of a
      // wide page he stays beside the name, so the first scroll sets him off.
      function wanted() {
        if (wide() && window.scrollY < 100) return 0;
        let best = wide() ? 0 : 1;
        for (let i = best; i < STOPS.length; i++) {
          const place = spot(i);
          if (place && place.y - window.scrollY < window.innerHeight * 0.8) best = i;
        }
        return best;
      }

      const onScreen = () =>
        at.y > window.scrollY && at.y < window.scrollY + window.innerHeight + figure();

      function showLedge(stop: number) {
        const place = spot(stop);
        if (!ledge.current || !place) return;
        ledge.current.hidden = stop > 0;
        const edge = (document.documentElement.clientWidth + COLUMN) / 2;
        ledge.current.style.width = `${place.x + 48 - edge}px`;
        ledge.current.style.translate = `${edge}px ${place.y}px`;
      }

      // Strings the rope he slides along, from above one spot to above the next.
      function hangRope(to: { x: number; y: number }, time: number) {
        const line = rope.current;
        if (!line) return;
        const up = GRIP * unit();
        const angle = Math.atan2(to.y - from.y, to.x - from.x);
        line.style.width = `${Math.hypot(to.x - from.x, to.y - from.y) + 120}px`;
        line.style.transform = `translate(${from.x}px, ${from.y - up}px) rotate(${angle}rad) translateX(-60px)`;
        line.animate(
          [
            { opacity: 1, clipPath: "inset(-2px 100% -2px 0)", easing: "ease-out" },
            { opacity: 1, clipPath: "inset(-2px 0 -2px 0)", offset: 0.25 },
            { opacity: 1, clipPath: "inset(-2px 0 -2px 0)", offset: 0.8 },
            { opacity: 0, clipPath: "inset(-2px 0 -2px 0)" },
          ],
          { duration: time + 250 },
        );
      }

      // He flies in half ellipses, bulging to one side and then the other. Where two
      // meet, both run straight across, so the path never has a corner.
      function weave(to: { x: number; y: number }, progress: number) {
        const count = flight.bends.length;
        const at = Math.min(progress * count, count - 1e-6);
        const turn = Math.PI * (at % 1);
        const along = (Math.floor(at) + (1 - Math.cos(turn)) / 2) / count;
        const bulge = flight.bends[Math.floor(at)] * Math.sin(turn);
        const [dx, dy] = [to.x - from.x, to.y - from.y];
        const far = Math.hypot(dx, dy) || 1;
        return {
          x: from.x + dx * along - (dy / far) * bulge,
          y: from.y + dy * along + (dx / far) * bulge,
        };
      }

      // Where he hovers for a moment before he sets himself down.
      const above = (place: { x: number; y: number }) => ({ x: place.x, y: place.y - 0.55 * unit() });

      function planFlight(place: { x: number; y: number }, onward: boolean) {
        const to = above(place);
        const page = document.documentElement.clientWidth;
        const [dx, dy] = [to.x - from.x, to.y - from.y];
        const far = Math.hypot(dx, dy) || 1;
        const count = clamp(Math.round(far / (figure() * 2)), 2, 4);
        // The first bend goes towards the middle, or keeps the way he was already going.
        const [across, rise] = [-dy / far, dx / far];
        const first = Math.sign(across * (onward ? heading.x : page / 2 - from.x)) || 1;
        const bends = Array.from({ length: count }, (_, i) => {
          const way = i % 2 ? -first : first;
          const x = from.x + (dx * (i + 0.5)) / count;
          const y = from.y + (dy * (i + 0.5)) / count;
          // Never further than the edge of the page, or up behind the header.
          const beside = (way * across > 0 ? page - x : x) - figure() * 0.35;
          const over = way * rise < 0 ? y - window.scrollY - 60 - figure() * 0.75 : Infinity;
          const most = Math.min((far / count) * 0.45, wide() ? 150 : 80);
          const room = Math.min(beside / Math.max(Math.abs(across), 0.2), over / Math.max(Math.abs(rise), 0.2));
          return way * clamp(room, most * 0.55, most);
        });
        flight = {
          by: "fly",
          time: clamp(800 + far * 1.7, 1200, 2400),
          ...{ arc: 0, flip: 0, twirl: 0 },
          ...{ bends, bend: 0, onward },
        };
        if (!onward) flown.length = 0;
        if (trail.current) trail.current.style.opacity = "1";
      }

      // The last stretch of his path stays behind him as a dashed line. The dashes
      // keep their place on the page while the line gets shorter at the far end.
      function drawTrail() {
        const spot = { x: at.x, y: at.y - unit() };
        const last = flown.at(-1);
        flown.push({ ...spot, length: last ? last.length + Math.hypot(spot.x - last.x, spot.y - last.y) : 0 });
        while (flown[flown.length - 1].length - flown[0].length > figure() * 1.7) flown.shift();
        trail.current?.setAttribute("d", "M" + flown.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L"));
        trail.current?.setAttribute("stroke-dashoffset", String(flown[0].length % DASH));
      }

      const travel = (next: number) => {
        const drop = (spot(next)?.y ?? at.y) - at.y;
        if (drop < -40) return "fly";
        return STOPS[next].by === "rope" && drop < 140 ? "jump" : STOPS[next].by;
      };

      function takeOff(time: number, next: number, onward = false) {
        const place = spot(next);
        if (!place) return;
        const by = away ? "fly" : travel(next);
        away = false;
        goal = next;
        // If he was left behind off screen, he comes in from the nearest edge.
        if (!onward) {
          at.y = clamp(at.y, window.scrollY - 20, window.scrollY + window.innerHeight + figure());
          pull = 0;
        }
        Object.assign(from, { x: at.x, y: at.y + pull });
        const [dx, dy] = [place.x - at.x, place.y - at.y];
        const far = Math.hypot(dx, dy);
        const across = Math.abs(dx) > 90;
        // Jump as high as the screen has room for, so the flip is never cut off.
        const ceiling = window.scrollY + 60 + figure() * 0.8;
        const lift = clamp(Math.min(at.y, place.y) - ceiling, 0, wide() ? 90 : 46);
        const fromAbove = at.y < window.scrollY + 60;
        topple = across ? -Math.sign(dx) : 1;
        if (by === "fly") planFlight(place, onward);
        else if (by === "rope") {
          flight = { ...flight, by, time: clamp(700 + far / 1.3, 900, 1500), arc: 0, flip: 0, twirl: 0 };
          hangRope({ x: place.x, y: place.y - 0.5 * unit() }, flight.time);
        } else {
          flight = {
            ...flight,
            by,
            time: clamp(560 + far / 2.4, 620, 1050),
            arc: fromAbove ? 0 : Math.abs(dy) / 4 + lift,
            flip: across ? topple * Math.PI * 2 : 0,
            twirl: across ? 0 : Math.PI * 2,
          };
        }
        say("");
        showLedge(next);
        if (next === 0) {
          ledge.current?.animate([{ scale: "0 1" }, { scale: "1 1" }], { duration: 420, easing: "ease-out" });
        }
        root.current?.toggleAttribute("data-left", place.side < 0);
        play(by === "fly" ? "whoosh" : by === "rope" ? "slide" : "hop");
        [mode, since] = ["fly", time];
      }

      const reply = (kind: keyof typeof LINES) => say(LINES[kind][turns[kind]++ % LINES[kind].length]);

      // He squashes, springs back, and kicks up some dust.
      function thud() {
        speed[TALL] = -6;
        play("land");
        [...(dust.current?.children ?? [])].forEach((speck, i, all) => {
          const way = (i / (all.length - 1)) * 2 - 1;
          speck.animate(
            [
              { transform: "translate(0, -2px)", opacity: 1 },
              { transform: `translate(${way * 46}px, ${-16 + Math.abs(way) * 12}px) scale(0.2)`, opacity: 0 },
            ],
            { duration: 480, easing: "cubic-bezier(0.1, 0.7, 0.3, 1)" },
          );
        });
      }

      // Back on his feet. The page may have moved on in the meantime.
      function settle(time: number) {
        const here = wanted() === goal && !away;
        [mode, since] = [here ? "idle" : "crouch", time];
        return here;
      }

      function greet(time: number) {
        if (spoken.has(goal)) return;
        if (!spoken.size) {
          say("hi! nice to meet you.");
          waveUntil = time + 2000;
          window.setTimeout(() => {
            if (!gone && mode === "idle" && spoken.size === 1) say(STOPS[0].line);
          }, 3200);
        } else {
          say(STOPS[goal].line);
          if (goal === STOPS.length - 1) waveUntil = time + 2000;
        }
        spoken.add(goal);
      }

      // Right under the header there is no room above his head, so he talks sideways.
      const placeBubble = () =>
        root.current?.toggleAttribute("data-low", at.y - window.scrollY < figure() + 84);

      function pin(sink = 0, drift = 0) {
        if (!root.current || !canvas.current || !dust.current) return;
        const seat = now[SEAT] * HIPS * unit();
        root.current.style.transform = `translate(${at.x}px, ${at.y + seat}px)`;
        placeBubble();
        dust.current.style.translate = `0 ${-seat}px`;
        const tall = now[TALL];
        canvas.current.style.transform = `translate(${drift}px, ${sink}px) scale(${2 - tall}, ${tall})`;
      }

      // Where his feet are in his own units, with y pointing up, for the cape.
      const inUnits = (sink = 0, drift = 0) =>
        [(at.x + drift) / unit(), -(at.y + sink) / unit() - now[SEAT] * HIPS] as const;

      function step(time: number) {
        // A device that keeps missing frames gets a smaller, cheaper picture.
        slow = Math.max(0, slow + (time - last > 40 ? 1 : -0.1));
        if (slow > 9 && canvas.current && canvas.current.width > 180) {
          canvas.current.width = canvas.current.height = 180;
        }
        const seconds = Math.min((time - last) / 1000, 0.05);
        last = time;
        const age = time - since;
        if (away) journey.waitUntil = time + 500;
        const side = spot(goal)?.side ?? 1;
        const { habit } = STOPS[goal];
        const benched = habit === "sit" || habit === "type";
        // He gets into position on the way down, so he lands already seated.
        const arriving = mode === "fly" && age > flight.time * FINAL[flight.by];
        const home = arriving || (!away && ["land", "idle", "giggle", "shoe", "asleep"].includes(mode));
        const seated = home && benched;
        const inverted = home && habit === "headstand";
        // Without a visitor around, he slowly comes to rest.
        const lively = home && habit !== "stand" && time - stirred < 8000 ? 1 : 0;
        let kick = 0; // how far his legs fly up as he lands on his seat
        let target = home ? POSES[habit] : POSES.stand;
        let turn = side * (seated ? -0.62 : -0.35); // half facing the page
        let roll = 0;
        let twirl = 0;
        let flat = 0; // 0 standing, 1 lying on his back
        let lift = 0; // small hops, in pixels
        let drift = 0;
        let lean = 0; // the bank he is easing towards
        let eyes = clamp(Math.abs(time - blinkAt - 90) / 70, 0, 1);

        if (mode === "crouch") {
          target = POSES.crouch;
          // From the bench or a headstand he needs a moment to get on his feet.
          if (age > (now[SEAT] + Math.abs(now[TOPSY]) > 0.3 ? 260 : 150)) takeOff(time, wanted());
        } else if (mode === "fly") {
          const to = spot(goal) ?? at;
          const u = clamp(age / flight.time, 0, 1);
          if (flight.by === "fly") {
            const v = clamp(u / FINAL.fly, 0, 1);
            const progress = flight.onward ? Math.sin((v * Math.PI) / 2) : ease(v);
            const hover = above(to);
            const place = weave(hover, progress);
            const settling = ease(clamp((u - FINAL.fly) / (1 - FINAL.fly), 0, 1));
            // While the page keeps moving, he keeps up with it instead of leaving the screen.
            const top = window.scrollY + 60 + figure();
            const bottom = window.scrollY + window.innerHeight * 0.82;
            const behind =
              hover.y < from.y
                ? Math.max(0, place.y - Math.max(bottom, hover.y))
                : Math.min(0, place.y - Math.min(top, hover.y));
            pull += (behind - pull) * (1 - Math.exp(-14 * seconds));
            pull *= 1 - settling;
            place.y += (to.y - hover.y) * settling - pull;
            if (seconds) [heading.x, heading.y] = [(place.x - at.x) / seconds, (place.y - at.y) / seconds];
            Object.assign(at, place);
            if (!arriving) {
              // Head first, belly down, face to the reader.
              const pace = Math.hypot(heading.x, heading.y) / unit();
              lean = -Math.atan2(heading.x, -heading.y) * clamp(pace / 4, 0, 1);
              target = POSES.soar;
              turn = -Math.sin(bank) * 0.95;
              drawTrail();
            } else if (trail.current) trail.current.style.opacity = "0";

            // If the page has moved on, he flies on without landing. He switches where
            // two bends meet, because every flight can start smoothly from there.
            const bend = Math.floor(progress * flight.bends.length);
            const next = bend > flight.bend || arriving ? wanted() : goal;
            flight.bend = bend;
            if (next !== goal && travel(next) === "fly") takeOff(time, next, !arriving);
          } else if (flight.by === "rope") {
            // Hands on the rope, feet trailing, then he lets go and drops onto the line.
            const slide = ease(clamp(u / 0.88, 0, 1));
            const fall = clamp((u - 0.88) / 0.12, 0, 1);
            const gap = 0.5 * unit();
            at.x = from.x + (to.x - from.x) * slide;
            at.y = from.y + (to.y - gap - from.y) * slide + gap * fall * fall;
            const way = Math.sign(to.x - from.x) || 1;
            roll = -way * 0.34 * Math.sin(Math.PI * clamp(u / 0.88, 0, 1));
            drift = Math.sin(roll) * unit();
            if (!arriving) [target, turn] = [POSES.hang, way * 0.9];
          } else {
            at.x = from.x + (to.x - from.x) * u;
            at.y = flight.by === "drop"
              ? from.y + (to.y - from.y) * u * u
              : from.y + (to.y - from.y) * u - 4 * flight.arc * u * (1 - u);
            const spin = ease(clamp((u - 0.1) / 0.75, 0, 1));
            roll = flight.flip * spin;
            twirl = flight.twirl * spin;
            if (flight.flip && !arriving) turn = -Math.sign(flight.flip) * 1.1;
            if (!seated && !inverted) {
              target = flight.by === "jump" && u > 0.2 && u < 0.72 ? POSES.tuck : POSES.fly;
            }
          }
          kick = 1.25;
          if (u === 1) {
            thud();
            [mode, since] = ["land", time];
          }
        } else if (mode === "land") {
          if (habit === "stand" || away) target = away && age > 220 ? POSES.waveOut : POSES.crouch;
          kick = 0.9;
          if (age > (away ? 1300 : 130) && settle(time)) greet(time);
        } else if (mode === "giggle") {
          target = inverted ? target : POSES.giggle;
          roll = Math.sin(age / 36) * 0.06 * (1 - age / 1400);
          eyes = 0.12;
          if (age > 1300) settle(time);
        } else if (mode === "shoe") {
          target = POSES.shoe;
          turn = side * -0.7;
          if (!seated) lift = Math.abs(Math.sin((age / 300) * Math.PI)) * figure() * 0.07;
          eyes = 0.3;
          if (age > 1500) settle(time);
        } else if (mode === "slip") {
          // His feet shoot out and he lands on his back, head towards the page.
          const u = clamp(age / 460, 0, 1);
          target = POSES.fly;
          turn = side * 1.1;
          flat = u * u;
          lift = figure() * 0.7 * u * (1 - u);
          if (u === 1) {
            thud();
            reply("down");
            [mode, since] = ["down", time];
          }
        } else if (mode === "down") {
          target = POSES.flop;
          turn = side * 1.1;
          flat = 1;
          eyes = -1;
          if (age > 2300) [mode, since] = ["up", time];
        } else if (mode === "up") {
          const u = clamp(age / 420, 0, 1);
          target = POSES.crouch;
          flat = 1 - ease(u);
          lift = figure() * 0.5 * u * (1 - u);
          if (u === 1 && settle(time)) reply("up");
        } else if (mode === "held") {
          // He hangs from the pointer by both hands, feet trailing.
          const to = { x: grip.x, y: grip.y + window.scrollY + GRIP * unit() };
          const keep = Math.exp(-16 * seconds);
          if (seconds) {
            toss.x = toss.x * keep + ((to.x - at.x) / seconds) * (1 - keep);
            toss.y = toss.y * keep + ((to.y - at.y) / seconds) * (1 - keep);
          }
          Object.assign(at, to);
          target = [...POSES.hang];
          const kicking = 0.1 * Math.sin(time / 110);
          target[23] += kicking;
          target[26] -= kicking;
          turn = clamp(toss.x / 1400, -0.8, 0.8);
          drift = Math.sin(sway) * unit();
        } else if (mode === "toss") {
          const before = at.y;
          const edge = figure() * 0.3;
          const page = document.documentElement.clientWidth;
          toss.y += figure() * 15 * seconds;
          at.x += toss.x * seconds;
          at.y += toss.y * seconds;
          if (at.x < edge || at.x > page - edge) {
            at.x = clamp(at.x, edge, page - edge);
            toss.x *= -0.6;
            play("land");
          }
          sway -= (toss.x / figure()) * 1.3 * seconds;
          target = POSES.fly;
          turn = clamp(toss.x / 900, -1, 1);
          const shelf = shelves
            .filter(({ left, right, y }) => at.x > left && at.x < right && before <= y && at.y >= y)
            .sort((a, b) => a.y - b.y)[0];
          if (shelf) touchDown(time, shelf.y, side);
        } else if (mode === "cheer") {
          const u = clamp(age / 1000, 0, 1);
          target = POSES.fly;
          twirl = Math.PI * 2 * ease(clamp(u * 2, 0, 1));
          lift = Math.abs(Math.sin(u * Math.PI * 2)) * figure() * 0.16;
          if (u === 1) {
            thud();
            settle(time);
          }
        } else if (mode === "asleep") {
          eyes = 0;
        } else if (time < waveUntil) {
          target = Math.floor(time / 170) % 2 ? POSES.waveIn : POSES.waveOut;
        }

        if (time < squintUntil) eyes = Math.min(eyes, 0.14);

        target = [...target];
        const swing = now[SWING];
        if (seated) {
          // Legs swing out of step; a poked shoe makes them kick.
          const pace = mode === "shoe" ? 70 : 250;
          const leg = (step: number) => 0.1 + kick + swing * 0.62 * Math.sin(time / pace + step);
          target.splice(LEGS, 12, ...dangle([leg(0), leg(2.6)]));
          target[2] += swing * 0.03 * Math.sin(time / pace + 1);
          // Typing comes in bursts. The two numbers are the height of each hand.
          if (habit === "type" && mode === "idle" && Math.sin(time / 640) > -0.5) {
            target[10] += swing * 0.05 * Math.sin(time / 38);
            target[13] += swing * 0.05 * Math.sin(time / 38 + 2.4);
          }
        } else if (inverted) {
          // Upside down, his legs scissor to keep the balance.
          const sway = swing * Math.sin(time / 330);
          target[17] += sway * 0.12;
          target[20] -= sway * 0.12;
          target[23] += sway * 0.34;
          target[26] -= sway * 0.34;
          roll += swing * 0.05 * Math.sin(time / 470);
        }

        // Between things to do, his head follows the mouse, or bobs to a tune.
        let [gazeX, gazeY, tilt] = [home && mode !== "fly" ? -turn : 0, 0, 0];
        if (mode === "asleep") [gazeY, tilt] = [0.34, 0.16];
        else if (mode === "idle" && time < waveUntil) tilt = -0.12;
        else if (mode === "idle") {
          const eyes = at.y - window.scrollY - figure() * 0.55;
          const near = mouse && Math.hypot(mouse.x - at.x, mouse.y - eyes) < 260;
          if (habit === "type" && age > 2600 && !near) [gazeX, gazeY] = [0, 0.32]; // back to work
          else if (mouse && !inverted) {
            gazeX = clamp((mouse.x - at.x) / 420, -0.9, 0.9) - turn;
            gazeY = clamp((mouse.y - eyes) / 600, -0.35, 0.4);
          }
          tilt = swing * 0.07 * Math.sin(time / 500);
        }

        const seat = seated ? 1 : 0;
        const topsy = inverted ? topple : 0;
        const pep = mode === "shoe" ? 1.3 : lively;
        const laptop = seated && habit === "type" && mode !== "fly" ? 1 : 0;
        const aim = [...target, turn, gazeX, gazeY, tilt, 1, seat, topsy, pep, laptop];
        const swaying = mode === "idle" && time > waveUntil && lively > 0;
        let busy = mode !== "idle" || time < waveUntil || time - blinkAt < 180 || (swaying && onScreen());
        for (let tick = 0; tick < 2; tick++) {
          aim.forEach((want, i) => {
            const soft = (i >= TURN && i <= TILT) || i === TOPSY || i === SWING;
            speed[i] += ((want - now[i]) * (soft ? 120 : 300) - speed[i] * 21) * (seconds / 2);
            now[i] += speed[i] * (seconds / 2);
          });
        }
        busy ||= onScreen() && aim.some((want, i) => Math.abs(want - now[i]) + Math.abs(speed[i]) > 0.01);

        // He leans over the shorter way round.
        const round = lean - bank;
        bank += Math.atan2(Math.sin(round), Math.cos(round)) * (1 - Math.exp(-9 * seconds));
        if (flat) roll = side * flat * (Math.PI / 2);
        if (mode !== "toss") {
          // Carried, he swings like a pendulum. Otherwise he quickly finds his balance.
          const held = mode === "held";
          const trailing = held ? clamp(-toss.x / 1000, -0.9, 0.9) : 0;
          swaySpeed += ((trailing - sway) * (held ? 70 : 130) - swaySpeed * (held ? 4 : 16)) * seconds;
          sway += swaySpeed * seconds;
          busy ||= Math.abs(sway) + Math.abs(swaySpeed) > 0.01;
        }
        roll += sway;
        const sink = (flat * 0.62 - Math.abs(now[TOPSY]) * 0.06) * unit() - lift;
        const body = { yaw: now[TURN] + twirl, roll: roll + bank + now[TOPSY] * Math.PI };
        const floor = flat ? 0.1 - at.y / unit() : -Infinity;
        const cloth = cape(seconds, now, body, ...inUnits(sink, drift), swaying ? 1.5 : 0, floor);
        busy ||= onScreen() && cloth.moving;

        frame = busy ? requestAnimationFrame(step) : 0;
        // Slow swinging looks the same at half the frames, for half the work.
        if (busy && swaying && time - drawn < 25) return;
        drawn = time;
        root.current?.toggleAttribute("data-down", mode === "down");
        root.current?.toggleAttribute("data-asleep", mode === "asleep");
        [...(stars.current?.children ?? [])].forEach((star, i) => {
          const spin = time / 260 + (i * Math.PI * 2) / 3;
          const x = (side * -0.55 + Math.cos(spin) * 0.42) * unit();
          (star as HTMLElement).style.translate = `${x}px ${(-1.12 + Math.sin(spin) * 0.13) * unit()}px`;
        });
        pin(sink, drift);
        draw(now, {
          ...body,
          headYaw: now[GAZE_X],
          headNod: now[GAZE_Y],
          headRoll: now[TILT],
          open: eyes,
          laptop: clamp(now[LAPTOP], 0, 1),
          cape: cloth.points,
        });
      }

      function wake() {
        if (frame || still || mode === "hidden") return;
        last = performance.now();
        frame = requestAnimationFrame(step);
      }

      // Free to react to something: here, and not in the middle of anything.
      const free = () => (still || mode === "idle") && onScreen();

      function rouse() {
        if (mode !== "asleep") return false;
        [mode, since] = ["idle", performance.now()];
        speed[TALL] = 5;
        wake();
        return true;
      }

      function pickUp() {
        [mode, since, away, waveUntil] = ["held", performance.now(), true, 0];
        Object.assign(toss, { x: 0, y: 0 });
        if (trail.current) trail.current.style.opacity = "0";
        root.current?.toggleAttribute("data-left", grip.x < document.documentElement.clientWidth / 2);
        reply("held");
        play("pop");
        wake();
      }

      // Whatever is below him when he is let go can catch him, or else the screen's edge.
      function letGo() {
        const page = document.documentElement.clientWidth;
        const boxes = document.querySelectorAll("[data-bench], #projects article, #side-quests li");
        shelves = [...boxes].map((box) => {
          const { left, right, top } = box.getBoundingClientRect();
          return { left, right, y: top + window.scrollY };
        });
        shelves.push(...journey.roofs());
        const bottom = window.scrollY + window.innerHeight - 4;
        shelves.push({ left: 0, right: page, y: Math.max(bottom, at.y) });
        const most = figure() * 9;
        Object.assign(toss, { x: clamp(toss.x, -most, most), y: clamp(toss.y, -most, most) });
        [mode, since, swaySpeed] = ["toss", performance.now(), 0];
        play("whoosh");
      }

      // A hard landing knocks him over. After a soft one he wants another go.
      function touchDown(time: number, y: number, side: number) {
        const hard = Math.abs(toss.x) > figure() * 4 || toss.y > figure() * 9;
        at.y = y;
        // Carry on from the angle he lands at, the shorter way round.
        const angle = sway - (hard ? (side * Math.PI) / 2 : 0);
        sway = Math.atan2(Math.sin(angle), Math.cos(angle));
        thud();
        reply(hard ? "down" : "thrown");
        [mode, since] = [hard ? "down" : "land", time];
      }

      // Without motion he is simply there, in the section you are reading.
      function standStill() {
        const next = wanted();
        const place = spot(next);
        if (!place) return;
        goal = next;
        Object.assign(at, { x: place.x, y: place.y });
        const { habit } = STOPS[next];
        const seat = habit === "sit" || habit === "type" ? 1 : 0;
        const roll = habit === "headstand" ? Math.PI : 0;
        [...POSES[habit], 0, 0, 0, 0, 1, seat].forEach((value, i) => (now[i] = value));
        root.current?.toggleAttribute("data-left", place.side < 0);
        showLedge(next);
        pin();
        const yaw = place.side * (seat ? -0.62 : -0.35);
        const laptop = habit === "type" ? 1 : 0;
        let cloth = cape(0, now, { yaw, roll }, ...inUnits(), 0);
        for (let i = 0; i < 120; i++) cloth = cape(1 / 60, now, { yaw, roll }, ...inUnits(), 0); // let it hang
        draw(now, { yaw, roll, headYaw: -yaw, headNod: 0, headRoll: 0, open: 1, laptop, cape: cloth.points });
        greet(0);
      }

      function onScroll() {
        if (still) {
          if (wanted() !== goal) standStill();
          return;
        }
        stirred = performance.now();
        placeBubble();
        rouse();
        if (mode !== "idle") return;
        if (wanted() === goal) {
          if (STOPS[goal].habit !== "stand" && onScreen()) wake();
          return;
        }
        [mode, since] = ["crouch", performance.now()];
        if (!onScreen()) since -= 150;
        waveUntil = 0;
        wake();
      }

      // Sections move when something opens or the window changes size.
      function onResize() {
        const size = `${figure()}px`;
        if (canvas.current && canvas.current.style.width !== size) {
          canvas.current.width = canvas.current.height = wide() ? 352 : 260;
          canvas.current.style.width = canvas.current.style.height = size;
        }
        if (still) return standStill();
        if (mode !== "idle" && mode !== "asleep") return;
        const home = spot(goal);
        if (home) Object.assign(at, { x: home.x, y: home.y });
        showLedge(goal);
        pin();
        onScroll();
        wake();
      }

      function onPointer(event: PointerEvent) {
        if (event.pointerType !== "mouse") return;
        mouse = { x: event.clientX, y: event.clientY };
        stirred = performance.now();
        if (rouse()) reply("awake");
        if (mode === "idle" && onScreen()) wake();
      }

      // Passing over something is not interest, so the mouse has to rest there a moment.
      function onHover({ target, pointerType }: PointerEvent) {
        window.clearTimeout(remarkTimer);
        if (pointerType !== "mouse" || !(target instanceof Element)) return;
        const remark = REMARKS.find(([selector]) => !remarked.has(selector) && target.closest(selector));
        if (!remark) return;
        remarkTimer = window.setTimeout(() => {
          if (performance.now() < hushed || !free() || !target.matches(":hover")) return;
          remarked.add(remark[0]);
          say(remark[1]);
          speed[TALL] = 4;
          wake();
        }, 350);
      }

      function onNews(event: Event) {
        const news = (event as CustomEvent<News>).detail;
        rouse();
        if (!free()) return;
        const time = performance.now();
        stirred = time;
        say(NEWS[news]);
        if (still) return;
        if (news === "light") squintUntil = time + 1600;
        if (news === "copied" || news === "back") [mode, since] = ["cheer", time];
        else speed[TALL] = 4;
        wake();
      }

      const blink = window.setInterval(() => {
        if (mode !== "idle" || document.hidden || !onScreen()) return;
        blinkAt = performance.now();
        if (blinkAt - stirred > NAP) [mode, since] = ["asleep", blinkAt];
        wake();
      }, 4200);

      // A press that moves picks him up, even out of the air. One that doesn't is a poke.
      carry.current = ({ type, pointerId, currentTarget, clientX: x, clientY: y }) => {
        if (still || mode === "hidden") return;
        Object.assign(grip, { x, y });
        stirred = performance.now();
        if (type === "pointerdown") {
          pressed = { x, y };
          currentTarget.setPointerCapture(pointerId);
        } else if (type === "pointermove") {
          if (pressed && mode !== "held" && Math.hypot(x - pressed.x, y - pressed.y) > 8) pickUp();
        } else {
          pressed = null;
          if (mode === "held") letGo();
        }
      };

      // Height is where he was poked: 0 at the top of his hair, 1 at his soles.
      poke.current = (height) => {
        const time = performance.now();
        stirred = time;
        rouse();
        if (now[TOPSY]) height = Math.abs(now[TOPSY]) > 0.5 ? 1 - height : height;
        if (still) return reply("belly");
        if (mode === "down") {
          since = time - 700;
          return reply("asleep");
        }
        if (mode !== "idle" && mode !== "giggle" && mode !== "shoe") return;
        pokes = time - pokedAt < 1500 ? pokes + 1 : 1;
        pokedAt = time;
        waveUntil = 0;
        since = time;
        if (height < 0.46 || pokes > 3) {
          mode = "slip";
          pokes = 0;
          say("");
          play("slip");
        } else if (height < 0.76) {
          mode = "giggle";
          reply("belly");
          play("giggle");
        } else {
          mode = "shoe";
          reply("shoes");
          play("refused");
        }
        wake();
      };

      onResize();
      root.current!.style.visibility = "visible";
      if (!still) {
        goal = wanted();
        const first = spot(goal);
        if (first) {
          Object.assign(at, { x: first.x, y: window.scrollY - 10 });
          Object.assign(from, at);
          flight = { ...flight, by: "drop", time: 620 };
          stirred = performance.now();
          root.current!.toggleAttribute("data-left", first.side < 0);
          showLedge(goal);
          [mode, since] = ["fly", performance.now()];
          wake();
        }
      }

      // A frame later, because sections fade in as they scroll and move a little.
      const afterScroll = () => requestAnimationFrame(() => gone || onScroll());
      const sizes = new ResizeObserver(onResize);
      sizes.observe(document.body);
      window.addEventListener("scroll", afterScroll, { passive: true });
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("pointerover", onHover, { passive: true });
      window.addEventListener("sneh", onNews);
      return () => {
        cancelAnimationFrame(frame);
        window.clearInterval(blink);
        window.clearTimeout(remarkTimer);
        sizes.disconnect();
        window.removeEventListener("scroll", afterScroll);
        window.removeEventListener("pointermove", onPointer);
        window.removeEventListener("pointerover", onHover);
        window.removeEventListener("sneh", onNews);
      };
    }

    // He waits until the page has settled, so he never slows down the first view.
    const timer = window.setTimeout(arrive, 1200);
    return () => {
      gone = true;
      window.clearTimeout(timer);
      window.clearTimeout(quiet);
      leave();
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 z-30 h-0 w-full overflow-x-clip select-none print:hidden"
    >
      <span
        ref={ledge}
        hidden
        className="absolute top-0 left-0 origin-left border-t border-dashed border-line-strong"
      />
      <span
        ref={rope}
        className="absolute top-0 left-0 origin-top-left border-t-2 border-dashed border-accent opacity-0"
      />
      <svg className="absolute top-0 left-0 size-px overflow-visible">
        <path ref={trail} fill="none" strokeWidth="2" strokeDasharray="6 7" className="stroke-accent opacity-0 transition-opacity duration-500" />
      </svg>
      <div ref={root} className="group invisible absolute top-0 left-0">
        <span ref={dust}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((speck) => (
            <span
              key={speck}
              className="absolute -top-1 -left-0.5 size-1.5 rounded-full bg-accent opacity-0"
            />
          ))}
        </span>
        <canvas
          ref={canvas}
          className="absolute -bottom-6 left-0 max-w-none origin-[50%_86%] -translate-x-1/2 max-xl:-bottom-3.5"
        />
        <span ref={stars} className="hidden text-[14px] leading-none text-accent group-data-down:block max-xl:text-[10px]">
          {[0, 1, 2].map((star) => (
            <span key={star} className="absolute -top-2 -left-1.5">
              ✦
            </span>
          ))}
        </span>
        <span className="hidden font-note text-[22px] leading-none text-accent group-data-asleep:block max-xl:text-[17px]">
          {[0, 1, 2].map((z) => (
            <span
              key={z}
              style={{ animationDelay: `${z * 0.9}s` }}
              className="absolute bottom-[112px] left-5 animate-[doze_2.7s_ease-out_infinite_backwards] max-xl:bottom-[64px] max-xl:left-3"
            >
              z
            </span>
          ))}
        </span>
        <button
          type="button"
          tabIndex={-1}
          onPointerDown={(event) => carry.current(event)}
          onPointerMove={(event) => carry.current(event)}
          onPointerUp={(event) => carry.current(event)}
          onPointerCancel={(event) => carry.current(event)}
          onClick={(event) => {
            const box = event.currentTarget.getBoundingClientRect();
            poke.current((event.clientY - box.top) / box.height);
          }}
          className="pointer-events-auto absolute bottom-0 -left-7 h-32 touch-none w-14 group-data-down:-left-16 group-data-down:h-14 group-data-down:w-32 max-xl:-left-4 max-xl:h-[72px] max-xl:w-8 max-xl:group-data-down:-left-9 max-xl:group-data-down:h-8 max-xl:group-data-down:w-18"
        />
        {words.text ? (
          <span
            key={words.count}
            className="absolute bottom-[142px] left-0 w-max max-w-[176px] -translate-x-1/2 group-data-down:bottom-[96px] max-xl:right-[-34px] max-xl:bottom-[82px] max-xl:left-auto max-xl:max-w-none max-xl:translate-x-0 max-xl:group-data-left:right-auto max-xl:group-data-left:left-[-34px] max-xl:group-data-down:bottom-[58px] group-data-low:right-11! group-data-low:bottom-3! group-data-low:left-auto! group-data-low:translate-x-0! group-data-low:group-data-left:right-auto! group-data-low:group-data-left:left-11!"
          >
            <span className="relative block origin-bottom animate-[pop_0.3s_ease-out] rounded-2xl bg-ink px-3.5 py-1.5 text-center font-note text-[20px] leading-tight text-paper max-xl:origin-bottom-right max-xl:text-[18px] max-xl:group-data-left:origin-bottom-left max-xl:whitespace-nowrap">
              {words.text}
              <span className="absolute -bottom-1 left-1/2 -ml-1.5 size-3 rotate-45 bg-ink group-data-low:hidden max-xl:right-7 max-xl:left-auto max-xl:group-data-left:right-auto max-xl:group-data-left:left-[34px]" />
            </span>
          </span>
        ) : null}
      </div>
    </div>
  );
}
