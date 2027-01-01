"use client";

import { useEffect, useRef } from "react";
import { runLoop } from "@/lib/loop";
import { clamp, scatter, smooth } from "@/lib/pixels";

const STRANDS = 17;
const GAP = 9.5; // pixels between the columns of dots
const HEADER = 58; // the dots fade out before they reach it

const ramp = (from: number, to: number, value: number) => smooth(clamp((value - from) / (to - from)));

// A wide, messy wave of dots that calms down into one clean line with a cursor at its
// end, like the banner on LinkedIn. The dots make room for the mouse, and a click sends a
// ripple to the end of the line. Unravelling, it runs the other way: a clean line that
// falls apart.
export function Ribbon({ unravel = false }: { unravel?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    let [width, height, density] = [0, 0, 0];
    let [bead, glint] = ["", ""];
    let now = 0;
    let ripples: { x: number; born: number }[] = [];
    const mouse = { x: 0, y: 0, near: false, push: 0 };

    const picture = runLoop(canvas, {
      fps: 40,

      measure() {
        const { clientWidth, clientHeight } = canvas.parentElement!;
        const sharp = Math.min(window.devicePixelRatio, 2);
        if (!clientWidth || (clientWidth === width && clientHeight === height && sharp === density)) return false;
        [width, height, density] = [clientWidth, clientHeight, sharp];
        Object.assign(canvas, { width: width * sharp, height: height * sharp });
        return true;
      },

      restyle() {
        const styles = getComputedStyle(canvas);
        bead = styles.getPropertyValue("--bead");
        glint = styles.getPropertyValue("--glint");
      },

      draw(time, step) {
        now = time;
        mouse.push += ((mouse.near ? 1 : 0) - mouse.push) * Math.min(1, step * 6);
        ripples = ripples.filter((ripple) => time - ripple.born < 2.5);
        context.setTransform(unravel ? -density : density, 0, 0, density, unravel ? width * density : 0, 0);
        context.clearRect(0, 0, width, height);

        const arrive = ramp(0, 1.4, time);
        const scale = clamp(width / 860, 0.55);
        const end = { x: width - 46, y: height * 0.52 };
        const tall = height * 0.53; // how far the strands are apart where it starts
        const swell = height * 0.078;
        const middle = (STRANDS - 1) / 2;

        for (let x = end.x - GAP / 2; x > -12; x -= GAP) {
          const along = Math.max(0, x / end.x);
          const loose = 1 - ramp(0, 0.97, along); // 1 in the wave, 0 on the line
          const line = ramp(0.66, 1, along);
          for (let strand = 0; strand < STRANDS; strand++) {
            // Where the strands come close, every other one leaves, until one is left.
            let rank = 0;
            for (let off = Math.abs(strand - middle); off && off % 2 === 0; off /= 2) rank++;
            const room = strand === middle ? 1 : ramp(3.6, 7.4, ((tall * loose) / (STRANDS - 1)) * 2 ** rank);
            if (room < 0.04) continue;

            const across = strand / (STRANDS - 1);
            const wave =
              Math.sin(x / (128 * scale) + across * 3 + 0.4 - time * 0.35) +
              0.32 * Math.sin(x / (47 * scale) + across * 6.5 - time * 0.6);
            let y = end.y + loose * ((across - 0.5) * tall + swell * wave);

            const near = mouse.push * Math.exp(-(((x - mouse.x) ** 2 + (y - mouse.y) ** 2) / 46 ** 2));
            y += (y < mouse.y ? -1 : 1) * near * 20 * (1 - line * 0.55);
            let ripple = 0;
            for (const { x: from, born } of ripples) {
              const age = time - born;
              const front = from + age * 420 - (across - 0.5) * 70;
              ripple += Math.exp(-(((x - front) / 34) ** 2)) * 0.75 * Math.max(0, 1 - age / 2.2) * Math.min(1, age * 5);
            }

            const beat = 0.5 + 0.5 * Math.sin(x / (84 * scale) - across * 5.2 + 0.3 - time * 0.9);
            const light = Math.min(1.15, beat + ripple * 0.8 + near * 0.35);
            const bright =
              (ripple > 0.3 && scatter(strand, Math.round(x / GAP)) > 0.55) ||
              (light > 0.955 && along < 0.82 && scatter(strand, Math.round((x - time * 22) / GAP)) > 0.7);
            const size = (0.6 + 2.6 * light ** 2) * (1 - 0.45 * along) * (1 - line) + 1.55 * line + ripple * 0.45;
            context.globalAlpha =
              arrive *
              ramp(HEADER, HEADER + 38, y) *
              ((0.2 + 0.78 * Math.min(1, light)) * (1 - line) + 0.95 * line) *
              (0.35 + 0.65 * room);
            context.fillStyle = bright ? glint : bead;
            context.beginPath();
            context.arc(x, y, size * room * 1.08, 0, 7);
            context.fill();
          }
        }

        context.globalAlpha = time % 1.1 < 0.55 ? arrive : 0;
        context.fillStyle = bead;
        context.fillRect(end.x + 4, end.y - 9, 9, 18);
      },
    });

    const point = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      return { x: unravel ? box.right - event.clientX : event.clientX - box.left, y: event.clientY - box.top };
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "mouse") Object.assign(mouse, point(event), { near: true });
    };
    const onLeave = () => {
      mouse.near = false;
    };
    const onClick = (event: PointerEvent) => {
      ripples.push({ x: point(event).x, born: now });
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("click", onClick);
    return () => {
      picture.stop();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("click", onClick);
    };
  }, [unravel]);

  return (
    <div
      data-ribbon
      className="absolute inset-x-0 top-0 h-[228px] overflow-hidden [--bead:#dd5a10] [--glint:#571e08] sm:h-[288px] dark:[--bead:#ff7a1a] dark:[--glint:#ffe9cf]"
    >
      <canvas ref={ref} aria-hidden className="block size-full" />
    </div>
  );
}
