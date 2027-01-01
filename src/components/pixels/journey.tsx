"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { BOAT, chimney, drawTrain, stamp } from "@/components/pixels/train";
import { Pause, Play } from "@/components/ui/icons";
import * as land from "@/lib/journey";
import { FAR_WIDTH, GAP, PLACES, WIDTH } from "@/lib/journey";
import { clamp, dither, dotAt, fly, noise, runScene, scatter, smooth, type Spark } from "@/lib/pixels";
import { journey } from "@/lib/sneh";
import { play } from "@/lib/sound";

const LEG = 14; // seconds from one place to the next
const LINGER = 0.86; // how much the train slows down at a place: 1 would be a full stop

// From steady time to distance, both in places: quick in between, slow at each one.
const along = (trip: number) => trip - (LINGER / (2 * Math.PI)) * Math.sin(2 * Math.PI * trip);
function tripAt(distance: number) {
  let [low, high] = [distance - 0.5, distance + 0.5];
  for (let i = 0; i < 24; i++) {
    const middle = (low + high) / 2;
    if (along(middle) < distance) low = middle;
    else high = middle;
  }
  return low;
}
const wrap = (value: number, size: number) => ((value % size) + size) % size;

// Where the sun or the moon is. All of India shares one clock, so it can stay put
// while the country goes by. Both rise on the left and set on the right.
function lightNow() {
  const hour = wrap(Date.now() / 3_600_000 + 5.5, 24);
  const day = hour >= 6 && hour < 18;
  return { day, passed: day ? (hour - 6) / 12 : ((hour + 6) % 24) / 12 };
}

// The places Sneh has lived, seen from a train that never stops for long. Drag to look
// around, pick a place to go there, and click the sky for fireworks.
export function Journey({ clock }: { clock: ReactNode }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [here, setHere] = useState(0);
  const [paused, setPaused] = useState(false);
  const controls = useRef({ paused: false, go: (() => {}) as (place: number) => void });

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let country: ReturnType<typeof land.buildJourney> | null = null;
    let shore = 0; // the row where the ground begins
    let trip = 0; // in places, steady
    let camera = 0; // what is in the middle of the screen, in dots from Kolkata
    let rate = 1; // 0 while the train waits
    let speed = 0; // in dots a second
    let way = 1;
    let jump: { from: number; to: number; passed: number; time: number } | null = null;
    let drag: { x: number; y: number; camera: number; moved: boolean } | null = null;
    let place = 0;
    let sparks: Spark[] = [];
    let smoke: { x: number; y: number; age: number }[] = [];
    let puff = 0;

    function travel(step: number) {
      const before = camera;
      const waiting = controls.current.paused || performance.now() < journey.waitUntil;
      rate += ((waiting ? 0 : 1) - rate) * (1 - Math.exp(-step * 4));
      if (jump) {
        jump.passed += step;
        const u = clamp(jump.passed / jump.time);
        camera = jump.from + (jump.to - jump.from) * smooth(u);
        if (u === 1) [trip, jump, rate] = [jump.to / GAP, null, 0];
      } else if (!drag?.moved && step) {
        trip += (step * rate) / LEG;
        camera = along(trip) * GAP;
      }
      if (step) speed += ((camera - before) / step - speed) * 0.3;
      if (Math.abs(speed) > 4) way = Math.sign(speed);
      const nearest = wrap(Math.round(camera / GAP), PLACES.length);
      if (nearest !== place) setHere((place = nearest));
    }

    const scene = runScene(canvas, {
      fps: 30,

      resize(cols, rows) {
        shore = rows - Number(getComputedStyle(canvas).getPropertyValue("--ground"));
        country = land.buildJourney(shore, scatter);
        sparks = [];
      },

      paint(frame) {
        if (!country) return;
        const { cols, rows, time, step, dark, plot } = frame;
        const { kinds, open, far } = country;
        travel(step);
        const middle = Math.floor(cols / 2);
        const shift = Math.round(camera) - middle;
        const farShift = Math.round(camera / 2) - middle;
        const { day, passed } = lightNow();
        const size = day ? 27 : 21;
        const sun = {
          x: cols / 2 + (passed * 2 - 1) * Math.min(cols * 0.36, 130),
          y: shore - 8 - Math.sin(passed * Math.PI) * (shore - 16 - size),
        };
        const reach = day ? 46 : 34;

        const sky = (x: number, y: number) => {
          const [dx, dy] = [x - sun.x, y - sun.y];
          const off = Math.hypot(dx, dy);
          if (off < size) {
            if (day) {
              const top = clamp(0.5 - dy / size / 1.6);
              const shade = (dark ? 3.1 + 1.7 * top : 2.5 + 1.1 * top) - 0.9 * (off / size) ** 6;
              return Math.max(1, dither(shade, x, y));
            }
            const crater = noise((x - sun.x) * 0.16 + 9, (y - sun.y) * 0.16 + 9);
            const bright = 4.95 - 0.9 * clamp((dx + dy) / size) - 2.6 * clamp(crater - 0.58);
            return Math.max(1, dither(dark ? bright : bright - 1.2, x, y));
          }
          const ring = (off - size) / (day ? 62 : 40);
          const pulse = 0.9 + 0.1 * Math.sin(time * 0.8);
          const glow = Math.max(0, 1 - ring) ** 1.8 * (day ? 1.2 : 0.66) * pulse * clamp(y / 16);
          if (dark) return dither(glow * 1.55, x, y);
          return dither(glow * 0.85, x, y) ? 5 : 0;
        };

        // The shade of any dot above the ground. Dither patterns stick to the land, so
        // they travel with it instead of shimmering.
        const look = (x: number, y: number) => {
          const at = wrap(x + shift, WIDTH);
          const cell = y * WIDTH + at;
          const kind = kinds[cell];
          if (kind === land.AIR) {
            const behind = wrap(x + farShift, FAR_WIDTH);
            const depth = y - (shore - far[behind]);
            if (depth < 0) return sky(x, y);
            if (!dark) return dither(0.55 + (depth < 1 ? 0.4 : 0), behind, y) ? 4 : 5;
            return dither(0.45 + (depth < 1.5 ? 0.35 : 0), behind, y);
          }
          const off = Math.hypot(x - sun.x, y - sun.y);
          const lit = Math.exp(-off / reach) * (day ? 1 : 0.7);
          const grain = (scatter(at, y) - 0.5) * 0.5;
          const sides = open[cell];
          const facing = sides & (x < sun.x ? land.RIGHT : land.LEFT) ? 0.8 : 0;
          const edge = ((sides & land.TOP ? 0.9 : 0) + facing) * (0.35 + lit);
          const solid = (shade: number) => Math.max(1, dither(shade, at, y));
          switch (kind) {
            case land.WINDOW: {
              const on = scatter(at, y + Math.floor(time / 9 + scatter(at, y) * 9)) > (day ? 0.85 : 0.4);
              return on ? (day ? 3 : scatter(y, at) > 0.5 ? 5 : 4) : 1;
            }
            case land.LAMP:
              return day ? 3 : 4;
            case land.SIGN:
              return 5;
            case land.TRIM:
              return Math.max(2, dither(2 + lit * 0.9, at, y));
            case land.STONE:
              // Landmarks are dark against the sun or the moon, and lit where the sky is dark.
              return solid((off < size + 1 ? 0.9 : 1.5 + grain * 0.5) + edge);
            case land.MARBLE:
              return solid(2.5 + grain * 0.6 + edge + lit * 0.5);
            case land.SNOW:
              return solid((dark ? 3.1 : 4.3) + grain * 1.6 + edge * 0.8 + (sides & land.TOP ? 1 : 0));
            case land.ROCK: {
              // Fades into mist at the foot, so the temple and the pines stand out.
              const mist = dither(0.1 + (shore - y) / 46 + grain + edge * 0.7, at, y);
              return dark ? mist : mist ? 4 : 5;
            }
            case land.SAND:
              return solid((dark ? 1.15 : 2.9) + 0.5 * Math.sin(at * 0.11 + y * 0.9) + edge * 1.4 + lit * 0.4);
            case land.LEAF:
              return solid(1 + grain * 1.6 + edge * 0.9);
            default:
              return solid(0.85 + grain + edge);
          }
        };

        for (let y = 0; y < shore; y++) for (let x = 0; x < cols; x++) plot(x, y, look(x, y));

        const clear = (x: number, y: number) => {
          const over = y >= 0 && y < shore && kinds[y * WIDTH + wrap(x + shift, WIDTH)] === land.AIR;
          return over && y < shore - far[wrap(x + farShift, FAR_WIDTH)];
        };
        if (!day) {
          for (let i = 0; i < cols / 5; i++) {
            const [x, y] = [Math.floor(scatter(i, 1) * cols), Math.floor(scatter(i, 2) * (shore - 18))];
            const twinkle = Math.sin(time * (0.6 + scatter(i, 3) * 1.6) + i);
            if (twinkle > -0.5 && clear(x, y) && Math.hypot(x - sun.x, y - sun.y) > size + 5) {
              plot(x, y, dark ? (twinkle > 0.75 ? 5 : 2) : 3);
            }
          }
        } else {
          for (let i = 0; i < 5; i++) {
            const x = ((time * 5 + i * 9 + (i % 2) * 4) % (cols + 60)) - 30;
            const y = 12 + (i % 3) * 4 + Math.sin(time + i) * 1.5;
            const flap = Math.sin(time * 7 + i * 2) > 0 ? -1 : 1;
            for (const [dx, dy] of [[0, 0], [-1, flap], [1, flap], [-2, flap], [2, flap]]) {
              const [column, row] = [Math.round(x + dx), Math.round(y + dy)];
              if (clear(column, row)) plot(column, row, dark ? 1 : 2);
            }
          }
        }

        // The ground: water that shows it all again upside down, sand, or a field.
        for (let x = 0; x < cols; x++) {
          const at = x + shift;
          const ground = PLACES[wrap(Math.round((at + noise(at * 0.05, 40) * 50 - 25) / GAP), PLACES.length)].ground;
          plot(x, shore, 2);
          if (wrap(at, 4) < 2) plot(x, shore + 1, 1);
          for (let y = shore + 2; y < rows; y++) {
            const deep = y - shore;
            if (ground === "sand") {
              const ripple = Math.sin(deep * 1.5 + at * 0.07 + 5 * noise(at * 0.03, 7));
              const shade = dither(0.75 + 0.6 * ripple + 0.5 * noise(at * 0.06, deep * 0.5), wrap(at, 64), y);
              plot(x, y, shade && (dark ? shade : shade + 2));
            } else if (ground === "crops") {
              const wind = noise(at * 0.07 - time * 0.9, deep * 0.25);
              const row = wrap(at + deep * 2, 4) < 1 ? 1.3 : 0;
              plot(x, y, dither(0.35 + 1.5 * wind + row, wrap(at, 64), y));
            } else {
              const wave = Math.sin(y * 1.9 + time * 2.1 + noise(at * 0.06, time * 0.4) * 6);
              const shade = look(Math.round(x + wave * (0.6 + deep * 0.16)), Math.max(0, shore - 1 - Math.round(deep * 3.1)));
              const gone = 0.08 + deep * 0.03 + 0.3 * noise(at * 0.11 + time * 0.5, y * 0.9 - time * 0.3);
              if (!shade || dither(gone, x + 3, y + 5)) continue;
              plot(x, y, dark ? Math.max(1, shade - 1) : shade);
            }
          }
        }
        // Boats on the Hooghly.
        for (const [home, row] of [[-74, 9], [30, 7], [78, 11]]) {
          const x = wrap(home + Math.sin(time * 0.13 + home) * 9 - shift + 40, WIDTH) - 40;
          if (x < cols) stamp(BOAT, Math.round(x), shore + row + Math.round(Math.sin(time + home) * 0.6), plot);
        }

        const coaches = cols < 200 ? 2 : 3;
        if (step) {
          puff -= step * (0.4 + Math.min(1, Math.abs(speed) / 30));
          if (puff < 0) {
            smoke.push({ x: camera + chimney(coaches, way), y: shore - 11, age: 0 });
            puff = 0.22;
          }
          // At full speed the smoke is pulled along, or it would fall apart into balls.
          const pull = (speed - Math.sign(speed) * Math.min(Math.abs(speed), 26)) * step;
          smoke = smoke.filter((cloud) => {
            cloud.x += pull;
            return (cloud.age += step) < 2.4;
          });
        }
        for (const cloud of smoke) {
          const wide = 1.2 + cloud.age * 2;
          const [x, y] = [cloud.x - way * cloud.age * 2 - shift, cloud.y - cloud.age * 6];
          for (let dy = -Math.ceil(wide); dy <= wide; dy++) {
            for (let dx = -Math.ceil(wide); dx <= wide; dx++) {
              if (dx * dx + dy * dy > wide * wide) continue;
              const [column, row] = [Math.round(x + dx), Math.round(y + dy)];
              const shade = dither(3.6 * (1 - cloud.age / 2.4) ** 1.3, wrap(column + shift, 64), row);
              if (shade) plot(column, row, dark ? shade : shade > 2 ? 4 : 5);
            }
          }
        }
        const waving = Math.abs(speed) < 9;
        drawTrain(plot, { middle, bottom: shore - 1, way, travelled: camera, time, waving }, coaches);

        sparks = fly(sparks, frame, 16);
      },
    });

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    // Goes to a place the shorter way round, backwards if need be.
    controls.current.go = (target) => {
      const turns = wrap(target - camera / GAP + PLACES.length / 2, PLACES.length) - PLACES.length / 2;
      const to = Math.round(camera / GAP + turns) * GAP;
      if (calm.matches) {
        [camera, trip] = [to, to / GAP];
        scene.redraw();
      } else {
        jump = { from: camera, to, passed: 0, time: 1 + Math.abs(to - camera) / 260 };
      }
    };

    // While he falls the land stands still, so mini Sneh can land on what he sees.
    journey.roofs = () => {
      const box = canvas.getBoundingClientRect();
      const dot = box.width / canvas.width;
      const shift = Math.round(camera) - Math.floor(canvas.width / 2);
      return land.ROOFS.map(({ place: home, from, to, height }) => {
        const left = wrap(home * GAP + from - shift + WIDTH / 2, WIDTH) - WIDTH / 2;
        return {
          left: box.left + left * dot,
          right: box.left + (left + to - from) * dot,
          y: box.top + window.scrollY + (shore - height) * dot,
        };
      });
    };

    const onDown = (event: PointerEvent) => {
      const { x, y } = dotAt(canvas, event);
      drag = { x, y, camera, moved: false };
      canvas.setPointerCapture(event.pointerId);
    };
    const onMove = (event: PointerEvent) => {
      if (!drag) return;
      const { x } = dotAt(canvas, event);
      if (Math.abs(x - drag.x) > 2) [drag.moved, jump] = [true, null];
      if (!drag.moved) return;
      camera = drag.camera + drag.x - x;
      if (calm.matches) scene.redraw();
    };
    const onUp = () => {
      if (!drag) return;
      const { x, y, moved } = drag;
      drag = null;
      if (moved) [trip, rate] = [tripAt(camera / GAP), 0];
      else if (!calm.matches) {
        const burst = Array.from({ length: 70 }, (_, i) => {
          const angle = (i / 70) * Math.PI * 2;
          const push = 9 + 20 * scatter(i, x + y);
          return { x, y, dx: Math.cos(angle) * push, dy: Math.sin(angle) * push - 5, life: 1, fade: 0.65 };
        });
        sparks.push(...burst);
      }
    };
    const onCancel = () => {
      if (drag?.moved) [trip, rate] = [tripAt(camera / GAP), 0];
      drag = null;
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onCancel);
    return () => {
      scene.stop();
      journey.roofs = () => [];
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onCancel);
    };
  }, []);

  function toggle() {
    controls.current.paused = !paused;
    setPaused(!paused);
  }

  const { name, line } = PLACES[here];
  return (
    <div data-journey className="relative">
      <div className="mx-auto flex w-full max-w-[860px] items-center gap-3 px-3 pt-5 sm:gap-6 sm:px-7">
        <ol aria-label="Places I've lived" className="relative flex flex-1 justify-between">
          <li aria-hidden className="absolute inset-x-6 top-[14px] border-t border-dashed border-line-strong sm:inset-x-8" />
          {PLACES.map((stop, i) => (
            <li key={stop.name} className="relative">
              <button
                type="button"
                aria-current={i === here ? "location" : undefined}
                onClick={() => {
                  play("slide");
                  controls.current.go(i);
                }}
                className="group flex flex-col items-center gap-2 px-1 pt-2.5 pb-2 max-[379px]:px-0 font-mono text-[12px] leading-none text-muted transition-colors hover:text-ink aria-[current]:text-accent sm:px-2"
              >
                <span className="size-2.5 border border-line-strong bg-paper shadow-[0_0_0_4px_var(--paper)] transition-colors group-hover:border-accent group-aria-[current]:border-accent group-aria-[current]:bg-accent" />
                {stop.name}
              </button>
            </li>
          ))}
        </ol>
        {/* On the smallest phones the names need the whole row, so the key sits in the sky. */}
        <span className="flex shrink-0 max-[379px]:absolute max-[379px]:top-[78px] max-[379px]:right-3 max-[379px]:z-10 motion-reduce:hidden">
          <button
            type="button"
            onClick={toggle}
            aria-label={paused ? "Start the train" : "Stop the train"}
            className="key w-10 text-muted hover:text-ink md:w-9"
          >
            {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
          </button>
        </span>
      </div>

      <div className="relative">
        <div className="relative h-[330px] overflow-hidden [--dot-size:3] [--ground:34] sm:h-[376px] sm:[--dot-size:4] sm:[--ground:15]">
          <canvas
            ref={ref}
            aria-hidden
            className="pixels absolute bottom-0 left-1/2 block max-w-none -translate-x-1/2 touch-pan-y"
          />
        </div>
        <p className="pointer-events-none absolute inset-x-0 bottom-[66px] flex justify-center px-5 sm:bottom-3">
          <span
            key={here}
            className="animate-[fade-up_0.4s_ease-out] rounded-full bg-paper/80 px-4 py-2 font-mono text-[12px] leading-none text-muted backdrop-blur-sm"
          >
            {line ? (
              <>
                <span className="text-ink">{name}</span>. {line}
              </>
            ) : (
              clock
            )}
          </span>
        </p>
      </div>
    </div>
  );
}
