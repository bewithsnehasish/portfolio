// The places Sneh has lived, side by side in one long strip of dots that joins up at
// the ends. Everything is drawn from the ground up: x counts from the middle of a
// place and y is the height above the railway.

export const GAP = 400; // dots from the middle of one place to the next

export const PLACES = [
  { name: "kolkata", line: "where i'm from.", ground: "water" },
  { name: "rajasthan", line: "then the desert.", ground: "sand" },
  { name: "jammu", line: "then the mountains.", ground: "water" },
  { name: "punjab", line: "then engineering, at LPU.", ground: "crops" },
  { name: "hyderabad", line: "", ground: "water" }, // the clock speaks for this one
] as const;

export const WIDTH = GAP * PLACES.length;
export const FAR_WIDTH = WIDTH / 2; // the hills behind move at half the speed

// What a dot is made of.
export const AIR = 0;
export const WALL = 1;
export const TRIM = 2; // ledges, railings and cables that catch the light
export const WINDOW = 3; // some are lit, some aren't
export const LAMP = 4; // always lit
export const STONE = 5; // the landmarks
export const MARBLE = 6;
export const ROCK = 7;
export const SNOW = 8;
export const SAND = 9;
export const LEAF = 10;
export const SIGN = 11; // letters, the brightest thing around

// Which sides of a dot are open to the sky.
export const TOP = 1;
export const LEFT = 2;
export const RIGHT = 4;

// Flat places mini Sneh can land on.
export const ROOFS = [
  { place: 0, from: -150, to: -130, height: 18 },
  { place: 1, from: -14, to: 14, height: 48 },
  { place: 2, from: -34, to: 34, height: 14 },
  { place: 3, from: -44, to: 44, height: 30 },
  { place: 4, from: -12, to: 12, height: 46 },
  { place: 4, from: 52, to: 62, height: 46 },
];

const LETTERS = {
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
};

const CAMEL = [
  "..........##.",
  "....#....####",
  "...###....##.",
  "..#####..##..",
  ".#######.##..",
  "##########...",
  "#.#######....",
  "..##...##....",
  "..#.....#....",
  "..#.....#....",
];

const TRACTOR = [
  "..#####......",
  "..#...#...#..",
  "..#...#...#..",
  "..##########.",
  ".###########.",
  "####.#######.",
  "#..#....###..",
  ".##.....#.#..",
  ".........#...",
];

type Random = (x: number, y?: number) => number;

export function buildJourney(height: number, random: Random) {
  const kinds = new Uint8Array(WIDTH * height);
  let middle = 0; // of the place being drawn

  const dot = (x: number, y: number, kind: number) => {
    const row = height - 1 - Math.round(y);
    if (row < 0 || row >= height) return;
    kinds[row * WIDTH + ((((middle + Math.round(x)) % WIDTH) + WIDTH) % WIDTH)] = kind;
  };
  const block = (left: number, bottom: number, width: number, tall: number, kind: number) => {
    for (let x = left; x < left + width; x++) for (let y = bottom; y < bottom + tall; y++) dot(x, y, kind);
  };
  const line = (x1: number, y1: number, x2: number, y2: number, kind: number) => {
    const steps = Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))) || 1;
    for (let i = 0; i <= steps; i++) dot(x1 + ((x2 - x1) * i) / steps, y1 + ((y2 - y1) * i) / steps, kind);
  };
  const stamp = (art: string[], left: number, bottom: number, kind: number) =>
    art.forEach((row, y) =>
      [...row].forEach((mark, x) => mark === "#" && dot(left + x, bottom + art.length - 1 - y, kind)),
    );
  // How far a pointed arch reaches to each side at a height.
  const reach = (y: number, tall: number, half: number) => {
    const up = y / tall;
    return up < 0.5 ? half : half * Math.sqrt(Math.max(0, 1 - ((up - 0.5) / 0.5) ** 1.7));
  };
  const arch = (center: number, bottom: number, half: number, tall: number, kind: number) => {
    for (let y = 0; y < tall; y++) {
      const side = Math.floor(reach(y, tall, half));
      for (let x = -side; x <= side; x++) dot(center + x, bottom + y, kind);
    }
  };
  const dome = (center: number, bottom: number, half: number, kind: number, tall = half * 1.7) => {
    for (let y = 0; y <= tall; y++) {
      const up = y / tall;
      const side = Math.round(half * Math.sqrt(Math.max(0, 1 - up ** 2.2)) * (up < 0.15 ? 0.85 : 1));
      for (let x = -side; x <= side; x++) dot(center + x, bottom + y, kind);
    }
  };
  const tower = (left: number, width: number, tall: number, gap = 3) => {
    block(left, 0, width, tall, WALL);
    block(left, tall - 1, width, 1, TRIM);
    for (let y = 3; y < tall - 3; y += gap) {
      for (let x = left + 2; x < left + width - 1; x += 2) if (random(x, y) > 0.3) dot(x, y, WINDOW);
    }
  };
  const tree = (x: number, tall: number) => {
    block(x, 0, 1, 3, WALL);
    dome(x, 2, tall * 0.42, LEAF, tall - 2);
  };
  const pine = (x: number, tall: number) => {
    block(x, 0, 1, 2, WALL);
    for (let y = 2; y < tall; y++) {
      const side = Math.round(((tall - y) / tall) * tall * 0.34 * (0.6 + 0.4 * ((y % 4) / 3 < 0.5 ? 1 : 0.4)));
      block(x - side, y, side * 2 + 1, 1, LEAF);
    }
  };
  // A hill with a fort on it.
  const fort = (center: number, width: number, tall: number, walls: number[][]) => {
    for (let x = -width * 2; x <= width * 2; x++) {
      const hill = tall * Math.exp(-((x / width) ** 2)) - 1.5;
      if (hill > 0) block(center + x, 0, 1, Math.round(hill + random(x, 5) * 1.5), WALL);
    }
    for (const [left, right, top] of walls) {
      block(center + left, top - 3, right - left, 4, WALL);
      for (let x = left; x < right; x += 3) block(center + x, top + 1, 2, 1, TRIM);
      block(center + left - 1, 0, 5, top + 4, WALL);
      block(center + left - 1, top + 4, 5, 1, TRIM);
    }
  };
  // A little domed pavilion, as on the roofs of Rajasthan.
  const pavilion = (x: number, bottom: number) => {
    for (const post of [-3, 0, 3]) block(x + post, bottom, 1, 4, STONE);
    block(x - 4, bottom + 4, 9, 1, TRIM);
    dome(x, bottom + 5, 3, STONE, 4);
    dot(x, bottom + 10, TRIM);
  };

  function kolkata() {
    // Old houses by the river, and one very tall new one.
    for (let x = 104; x < 190; x += 15) tower(x, 13, 14 + Math.floor(random(x, 9) * 14), 4);
    tower(146, 9, 62);
    for (const x of [-186, -180, -104, -98]) tree(x, 9 + (x % 3));

    // Victoria Memorial.
    block(-170, 0, 60, 3, TRIM);
    block(-168, 3, 56, 14, MARBLE);
    block(-169, 17, 58, 1, TRIM);
    for (const x of [-163, -157, -151, -129, -123, -117]) arch(x, 4, 1, 8, WINDOW);
    for (const x of [-165, -115]) {
      block(x - 4, 3, 9, 19, MARBLE);
      block(x - 5, 22, 11, 1, TRIM);
      dome(x, 23, 4, MARBLE, 6);
      block(x, 29, 1, 3, TRIM);
    }
    block(-149, 3, 19, 20, MARBLE);
    arch(-140, 3, 4, 13, LAMP);
    block(-150, 23, 21, 1, TRIM);
    block(-147, 24, 15, 6, MARBLE);
    for (let x = -145; x < -133; x += 3) block(x, 25, 1, 4, WINDOW);
    block(-148, 30, 17, 1, TRIM);
    dome(-140, 31, 8, MARBLE, 14);
    block(-141, 45, 3, 3, TRIM);
    block(-140, 48, 1, 4, TRIM);

    // Howrah Bridge: two towers, and a web of steel that hangs between them.
    const [foot, deck] = [46, 13];
    const top = (x: number) => {
      const far = Math.abs(x);
      return far <= foot ? 27 + 27 * (far / foot) ** 2 : 54 - 38 * ((far - foot) / 50) ** 0.85;
    };
    for (let x = -96; x < 96; x++) line(x, top(x), x + 1, top(x + 1), TRIM);
    for (let x = -96; x <= 96; x += 8) {
      line(x, deck, x, top(x), WALL);
      if (x < 96) {
        const inward = x < -foot || (x >= 0 && x < foot);
        line(x, inward ? deck : top(x), x + 8, inward ? top(x + 8) : deck, WALL);
      }
    }
    for (const x of [-foot, foot]) {
      block(x - 3, 0, 2, 54, STONE);
      block(x + 2, 0, 2, 54, STONE);
      for (let y = 4; y < 54; y += 8) line(x - 2, y, x + 2, y + 6, TRIM);
      block(x - 4, 54, 9, 1, TRIM);
      block(x - 5, 0, 11, 3, STONE);
    }
    block(-104, deck - 2, 208, 2, STONE);
    block(-104, deck, 208, 1, TRIM);
    for (let x = -100; x < 104; x += 8) dot(x, deck + 2, LAMP);
  }

  function rajasthan() {
    // Dunes, with a caravan walking along one.
    const dune = (x: number) =>
      9 + 7 * Math.sin(x * 0.034 + 0.6) + 4 * Math.sin(x * 0.071 + 2) + 2 * Math.sin(x * 0.13);
    for (let x = -204; x < 204; x++) block(x, 0, 1, Math.max(3, Math.round(dune(x))), SAND);
    for (const x of [-142, -122, -102, -82]) stamp(CAMEL, x, Math.round(dune(x + 6)), MARBLE);

    fort(128, 34, 30, [[-46, -24, 12], [-30, -8, 21], [10, 30, 20], [26, 46, 11]]);
    block(117, 25, 24, 9, WALL);
    block(116, 34, 26, 1, TRIM);
    for (const x of [122, 129, 136]) arch(x, 26, 1, 5, LAMP);
    for (const x of [120, 138]) pavilion(x, 35);

    // Hawa Mahal: five floors of little windows, each bay with its own small roof.
    const floors = [33, 33, 27, 18, 9];
    floors.forEach((half, floor) => {
      const bottom = floor * 9;
      block(-half, bottom, half * 2 + 1, 9, STONE);
      for (let x = -half + 3; x <= half - 3; x += 6) {
        block(x + 3, bottom, 1, 8, AIR);
        arch(x, bottom + 2, 1, 5, floor || Math.abs(x) > 3 ? LAMP : WALL);
        block(x - 2, bottom + 8, 5, 1, TRIM);
        // Where the next floor is narrower, the bay ends in a dome.
        if (Math.abs(x) > (floors[floor + 1] ?? -1)) {
          dome(x, bottom + 9, 2, STONE, 3);
          dot(x, bottom + 13, TRIM);
        }
      }
    });
    block(-3, 0, 7, 11, STONE);
    arch(0, 0, 2, 9, WALL);
  }

  function jammu() {
    // The Himalayas, white from halfway up.
    for (let x = -206; x < 206; x++) {
      const peak = (at: number, tall: number, slope: number) => tall - Math.abs(x - at) * slope;
      const crag = random(x >> 1, 11) * 2.5 + random(x >> 3, 12) * 4;
      const tall =
        Math.max(peak(-150, 34, 0.55), peak(-96, 52, 0.72), peak(-52, 42, 0.8), peak(24, 64, 0.86), peak(70, 44, 0.7), peak(118, 57, 0.75), peak(168, 36, 0.6), 7) + crag - 3;
      const snow = 30 + 5 * Math.sin(x * 0.5) + random(x, 13) * 5;
      for (let y = 0; y < tall; y++) dot(x, y, y > snow ? SNOW : ROCK);
    }
    for (let x = -190; x < 196; x += 6 + Math.floor(random(x, 14) * 7)) {
      if (Math.abs(x) > 42) pine(x, 9 + Math.floor(random(x, 15) * 8));
    }
    fort(-118, 20, 16, [[-22, -6, 12], [6, 22, 12]]);

    // Raghunath Temple: a tall golden spire among smaller ones.
    const spire = (x: number, bottom: number, half: number, tall: number) => {
      for (let y = 0; y < tall; y++) {
        const side = Math.round(half * (1 - (y / tall) ** 1.9));
        block(x - side, bottom + y, side * 2 + 1, 1, y % 5 === 4 ? TRIM : STONE);
        if (side > 2) block(x - 1, bottom + y, 3, 1, y % 5 === 4 ? LAMP : TRIM);
      }
      block(x - 1, bottom + tall, 3, 1, LAMP);
      block(x, bottom + tall + 1, 1, 3, LAMP);
    };
    block(-36, 0, 73, 13, STONE);
    block(-37, 13, 75, 1, TRIM);
    for (const [x, half, tall] of [[-29, 5, 15], [29, 5, 15], [-16, 6, 22], [16, 6, 22], [0, 9, 38]]) {
      spire(x, 14, half, tall);
    }
    for (let x = -30; x <= 30; x += 10) arch(x, 1, x ? 2 : 3, x ? 8 : 10, LAMP);
    line(1, 55, 6, 54, TRIM);
  }

  function punjab() {
    for (const x of [-188, -178, -70, -64, 70, 78, 150, 160, 172, 184]) tree(x, 10 + (Math.abs(x) % 5));

    // A gurdwara, with its flag.
    block(-152, 0, 48, 12, MARBLE);
    block(-153, 12, 50, 1, TRIM);
    for (let x = -147; x < -106; x += 8) arch(x, 1, 2, 8, LAMP);
    block(-138, 13, 20, 7, MARBLE);
    block(-139, 20, 22, 1, TRIM);
    dome(-128, 21, 8, STONE, 12);
    block(-128, 33, 1, 4, LAMP);
    for (const x of [-149, -107]) {
      dome(x, 13, 3, STONE, 5);
      dot(x, 19, TRIM);
    }
    block(-94, 0, 1, 38, TRIM);
    for (let y = 0; y < 6; y++) block(-93, 32 + y, 8 - Math.abs(y - 3) * 2, 1, LAMP);

    // The campus.
    block(-50, 0, 101, 25, WALL);
    block(-51, 25, 103, 1, TRIM);
    for (let y = 4; y < 24; y += 5) {
      block(-50, y + 3, 101, 1, TRIM);
      for (let x = -47; x < 48; x += 4) block(x, y, 2, 2, WINDOW);
    }
    block(-15, 0, 31, 30, STONE);
    block(-17, 30, 35, 1, TRIM);
    for (let x = -12; x <= 12; x += 6) block(x - 1, 0, 2, 24, MARBLE);
    arch(0, 0, 4, 12, LAMP);
    block(-21, 32, 43, 18, WALL);
    block(-21, 50, 43, 1, TRIM);
    [..."LPU"].forEach((letter, i) => {
      LETTERS[letter as keyof typeof LETTERS].forEach((row, y) =>
        [...row].forEach((mark, x) => mark === "#" && block(-18 + i * 13 + x * 2, 46 - y * 2, 2, 2, SIGN)),
      );
    });
    tower(53, 12, 34, 4);
    tower(-66, 12, 31, 4);

    stamp(TRACTOR, 112, 0, STONE);
    for (let x = 130; x < 148; x++) block(x, 0, 1, 2 + (x % 2), SAND); // a stack of straw
  }

  function hyderabad() {
    // Golconda fort.
    fort(-107, 27, 29, [[-43, -21, 10], [-27, -9, 19], [9, 27, 20], [21, 41, 11]]);
    block(-118, 24, 23, 8, WALL);
    block(-119, 31, 25, 1, TRIM);
    for (const x of [-113, -107, -101]) arch(x, 25, 1, 5, LAMP);

    // The Buddha statue on its rock in Hussain Sagar.
    block(-47, 0, 13, 2, WALL);
    block(-45, 2, 9, 3, WALL);
    block(-45, 4, 9, 1, TRIM);
    for (let y = 5; y < 18; y++) block(y < 15 ? -43 : -42, y, y < 15 ? 5 : 3, 1, WALL);
    block(-42, 18, 3, 3, WALL);
    dot(-41, 21, TRIM);

    // HITEC City: the round Cyber Towers and its glass neighbours.
    block(33, 0, 17, 34, WALL);
    for (let y = 3; y < 33; y += 3) block(34, y, 15, 1, y % 2 ? WINDOW : TRIM);
    block(33, 33, 17, 1, TRIM);
    block(39, 34, 5, 3, WALL);
    tower(52, 11, 46);
    block(57, 46, 1, 6, TRIM);
    tower(65, 14, 27);
    tower(81, 9, 38);
    for (let x = 0; x < 9; x++) block(81 + x, 38, 1, Math.round(x * 0.7), WALL);

    // Durgam Cheruvu: the cable bridge.
    block(94, 8, 106, 2, WALL);
    block(94, 10, 106, 1, TRIM);
    for (const pylon of [120, 168]) {
      block(pylon - 1, 0, 3, 42, WALL);
      block(pylon, 42, 1, 3, TRIM);
      for (let far = 6; far <= 24; far += 6) {
        line(pylon, 40, pylon + far, 11, TRIM);
        line(pylon, 40, pylon - far, 11, TRIM);
      }
    }

    // Charminar. The two minarets at the back stand closer together.
    const minaret = (x: number, half: number, top: number, rings: number[]) => {
      const neck = rings[rings.length - 1];
      block(x - half, 0, half * 2 + 1, neck, STONE);
      block(x - half + 1, neck, half * 2 - 1, top - neck, STONE);
      for (const ring of rings) {
        block(x - half - 1, ring, half * 2 + 3, 1, STONE);
        block(x - half - 1, ring + 1, half * 2 + 3, 1, TRIM);
      }
      dome(x, top, half + 0.3, STONE);
      block(x, top + Math.ceil(half * 1.7) + 1, 1, 3, TRIM);
    };
    minaret(-9, 1, 56, [50]);
    minaret(9, 1, 56, [50]);
    block(-17, 0, 35, 39, STONE);
    block(-13, 39, 27, 6, STONE);
    for (let x = -10; x <= 10; x += 4) arch(x, 40, 1, 4, LAMP);
    block(-13, 45, 27, 1, TRIM);
    for (let x = -17; x <= 17; x += 2) dot(x, 39, TRIM);
    block(-17, 38, 35, 1, TRIM);
    block(-17, 29, 35, 1, TRIM);
    for (let x = -14; x <= 14; x += 4) arch(x, 31, 1, 5, LAMP);
    // The great arch is open, so the sky shows through it.
    for (let y = 0; y < 27; y++) {
      for (let x = -11; x <= 11; x++) {
        if (y < 24 && Math.abs(x) <= reach(y, 24, 8)) dot(x, y, AIR);
        else if (Math.abs(x) <= reach(y, 26, 9.4)) dot(x, y, TRIM);
      }
    }
    minaret(-20, 2, 59, [16, 29, 38, 51]);
    minaret(20, 2, 59, [16, 29, 38, 51]);
  }

  [kolkata, rajasthan, jammu, punjab, hyderabad].forEach((draw, i) => {
    middle = i * GAP;
    draw();
  });

  const open = new Uint8Array(kinds.length);
  for (let i = 0; i < kinds.length; i++) {
    const start = i - (i % WIDTH);
    if (i < WIDTH || !kinds[i - WIDTH]) open[i] |= TOP;
    if (!kinds[start + ((i - start + WIDTH - 1) % WIDTH)]) open[i] |= LEFT;
    if (!kinds[start + ((i - start + 1) % WIDTH)]) open[i] |= RIGHT;
  }
  return { kinds, open, far: farAway(random) };
}

// How high the land behind each place is: roofs, hills, peaks or trees.
function farAway(random: Random) {
  const roofs = (x: number) => 6 + 12 * random(Math.floor(x / 9), 2);
  const shapes = [
    roofs,
    (x: number) => 11 + 4 * Math.sin(x * 0.07) + 2 * Math.sin(x * 0.19),
    (x: number) => 30 + 11 * Math.sin(x * 0.09) + 7 * Math.abs(Math.sin(x * 0.23)) + 2 * random(x),
    (x: number) => 7 + 3 * Math.abs(Math.sin(x * 0.4)) + 2 * random(Math.floor(x / 5), 3),
    roofs,
  ];
  const step = FAR_WIDTH / shapes.length;
  return Float32Array.from({ length: FAR_WIDTH }, (_, x) =>
    shapes.reduce((most, shape, i) => {
      const off = Math.abs(((x - i * step + FAR_WIDTH * 1.5) % FAR_WIDTH) - FAR_WIDTH / 2);
      return Math.max(most, shape(x) * Math.min(1, Math.max(0, (step * 0.72 - off) / (step * 0.3))));
    }, 4),
  );
}
