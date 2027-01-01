import type { Frame } from "@/lib/pixels";

// The digits are shades, and a dot is empty.
const ENGINE = [
  "4444444.....44..",
  ".3...3..3...22..",
  ".3.5.3.333..22..",
  ".3.5.333333333..",
  ".33333333333333.",
  ".333333333333335",
  ".22222222222222.",
  "1111111111111111",
  ".2112.2112.211.2",
  ".2112.2112.211..",
];
const COACH = [
  ".44444444444444444.",
  ".33333333333333333.",
  ".35533553355335533.",
  ".35533553355335533.",
  ".33333333333333333.",
  ".22222222222222222.",
  "1111111111111111111",
  "..211.........211..",
  "..112.........112..",
];
const SNEH = [
  "..222.",
  "..255.",
  "..555.",
  ".4333.",
  ".4333.",
  "..333.",
  "..2.2.",
  "..2.2.",
];

export const BOAT = [
  "......3......",
  "....4444.....",
  "2...3553....2",
  "2222222222222",
  ".11111111111.",
];

type Plot = Frame["plot"];

// Draws a sprite with an empty line around it, so it stands out from what is behind.
export function stamp(art: string[], left: number, bottom: number, plot: Plot, flip = false) {
  const marks = art.flatMap((row, y) =>
    [...row].flatMap((mark, x) =>
      mark === "." ? [] : [{ x: left + (flip ? row.length - 1 - x : x), y: bottom - art.length + 1 + y, shade: +mark }],
    ),
  );
  for (const { x, y } of marks) {
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1]]) plot(x + dx, y + dy, 0);
  }
  for (const { x, y, shade } of marks) plot(x, y, shade);
}

export const trainLength = (coaches: number) => ENGINE[0].length + coaches * COACH[0].length;

// Where the smoke comes out, from the middle of the train.
export const chimney = (coaches: number, way: number) => way * (trainLength(coaches) / 2 - 3);

// A small steam train, with Sneh on the roof of the first coach. Way is 1 when it
// heads right and -1 when it heads left.
export function drawTrain(
  plot: Plot,
  at: { middle: number; bottom: number; way: number; travelled: number; time: number; waving: boolean },
  coaches: number,
) {
  const { middle, bottom, way, travelled, time, waving } = at;
  const length = trainLength(coaches);
  const flip = way < 0;
  // A part's left edge, given how far its front is from the front of the train.
  const place = (from: number, width: number) =>
    Math.round(flip ? middle - length / 2 + from : middle + length / 2 - from - width);
  for (let i = coaches - 1; i >= 0; i--) {
    stamp(COACH, place(ENGINE[0].length + i * COACH[0].length, COACH[0].length), bottom, plot, flip);
  }
  const engine = place(0, ENGINE[0].length);
  stamp(ENGINE, engine, bottom, plot, flip);

  // The wheels turn: one lit dot goes round in each.
  const turn = [[0, 0], [1, 0], [1, 1], [0, 1]][(((Math.floor(travelled / 2) * way) % 4) + 4) % 4];
  for (const wheel of [2, 7, 12]) {
    plot(engine + (flip ? 14 - wheel : wheel) + turn[0], bottom - 1 + turn[1], 4);
  }

  const seat = place(ENGINE[0].length + 5, SNEH[0].length);
  const roof = bottom - COACH.length;
  const bounce = !waving && Math.floor(travelled / 5) % 2 ? 1 : 0;
  stamp(SNEH, seat, roof - bounce, plot, flip);
  // His cape streams out behind him, and he waves at every stop.
  const back = flip ? seat + SNEH[0].length : seat - 1;
  const head = roof - bounce - SNEH.length + 1;
  for (let i = 0; i < (waving ? 2 : 4); i++) {
    const flutter = Math.round(Math.sin(time * 9 - i * 1.3) * (waving ? 0.3 : 0.9));
    plot(back - way * (i - 1), head + 4 + (waving ? i : flutter), 2);
    plot(back - way * (i - 1), head + 5 + (waving ? i : flutter), 2);
  }
  const hand = flip ? seat : seat + SNEH[0].length - 1;
  if (waving) {
    const up = Math.floor(time * 5) % 2;
    plot(hand, head + 2, 4);
    plot(hand + (up ? way : 0), head + 1, 5);
  } else plot(hand, head + 4, 4);
}
