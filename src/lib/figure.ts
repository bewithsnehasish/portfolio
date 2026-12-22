// Mini Sneh: a small clay figure drawn by the graphics card. There is no model
// file. The shader below describes a body out of soft shapes, and the poses move
// its joints. Units are roughly heads: feet at 0, top of the hair near 2.1.

const SHADER = `#version 300 es
precision highp float;
uniform float size, drop, open, laptop;
uniform vec2 lean;
uniform mat3 turn, look;
uniform vec3 elbow[2], hand[2], knee[2], foot[2], cape[5];
out vec4 color;

const float SKIN = 1., HAIR = 2., HOODIE = 3., JEANS = 4., SHOES = 5., HEAD = 6., LAPTOP = 7., CAPE = 8.;

float ball(vec3 p, vec3 r) {
  float a = length(p / r);
  return a * (a - 1.) / max(length(p / (r * r)), 1e-4);
}
float limb(vec3 p, vec3 a, vec3 b, float from, float to) {
  vec3 ab = b - a;
  float h = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-4), 0., 1.);
  return length(p - a - ab * h) - mix(from, to, h);
}
float box(vec3 p, vec3 r) {
  vec3 q = abs(p) - r;
  return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - .012;
}
// Joins two shapes with a soft seam, like pressed clay.
float blend(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.) / k;
  return min(a, b) - h * h * k * .25;
}
vec2 closer(vec2 a, vec2 b) { return a.x < b.x ? a : b; }

vec3 chest() { return vec3(lean.x, 1. - drop, lean.y); }
vec3 headSpace(vec3 p) { return (p - chest() - vec3(0, .52, .01)) * look; }

float arm(vec3 p, vec3 shoulder, vec3 e, vec3 h) {
  return blend(limb(p, shoulder, e, .09, .083), limb(p, e, mix(e, h, .8), .083, .08), .03);
}
float leg(vec3 p, vec3 hip, vec3 k, vec3 f) {
  return blend(limb(p, hip, k, .12, .1), limb(p, k, f + vec3(0, .07, -.01), .1, .092), .03);
}
float shoe(vec3 p, vec3 f) {
  return max(ball(p - f - vec3(0, .01, .05), vec3(.105, .095, .175)), f.y - p.y - .06);
}

// A sheet along the cape's five points: wider at the bottom, folded, edges curling.
float cloth(vec3 p) {
  float near = 1e3, down = 0.;
  vec2 rest, way;
  float x;
  for (int i = min(int(size), 0); i < 4; i++) {
    vec3 a = cape[i], ab = cape[i + 1] - a;
    float h = clamp(dot(p.yz - a.yz, ab.yz) / max(dot(ab.yz, ab.yz), 1e-4), 0., 1.);
    vec3 q = p - a - ab * h;
    float d = dot(q.yz, q.yz);
    if (d < near) { near = d; rest = q.yz; way = ab.yz; x = q.x; down = (float(i) + h) * .25; }
  }
  way = normalize(way + 1e-5);
  float off = dot(rest, vec2(way.y, -way.x)), past = 0.; // distance from the sheet, and past its ends
  if (down <= 0. || down >= 1.) past = dot(rest, way);
  else off = sign(off) * sqrt(near);
  off -= down * (.8 * x * x - .022 * cos(x * 21.));
  return (length(vec3(max(abs(x) - mix(.17, .43, down), 0.), off, past)) - .02) * .66;
}
// Distance to the figure, and which material is there.
vec2 map(vec3 p) {
  vec3 hips = vec3(0, .6 - drop, 0), top = chest(), side = vec3(.19, .1, 0);

  vec3 h = headSpace(p);
  float head = ball(h, vec3(.36, .37, .345));
  head = blend(head, ball(vec3(abs(h.x) - .365, h.y + .02, h.z + .02), vec3(.055, .085, .05)), .03);
  head = blend(head, ball(h - vec3(0, -.05, .355), vec3(.05, .043, .05)), .035);
  head = blend(head, ball(h - vec3(0, -.19, .09), vec3(.25, .2, .25)), .06);

  float hair = ball(h - vec3(0, .1, -.06), vec3(.405, .37, .375));
  hair = max(hair, -ball(h - vec3(.02, -.22, .36), vec3(.36, .43, .36)));
  hair = blend(hair, ball(h - vec3(-.17, .34, .17), vec3(.2, .13, .17)), .07);
  hair = blend(hair, ball(h - vec3(.12, .37, .16), vec3(.24, .15, .19)), .07);
  hair += .02 * sin(h.x * 20. + h.y * 9.) * sin(h.y * 16. - h.z * 8.) * sin(h.z * 17. + 1.);

  float shirt = limb(p * vec3(1, 1, 1.15), hips + vec3(0, .07, 0), top + vec3(0, .02, 0), .235, .21);
  shirt = blend(shirt, arm(p, top + side * vec3(-1, 1, 1), elbow[0], hand[0]), .05);
  shirt = blend(shirt, arm(p, top + side, elbow[1], hand[1]), .05);
  vec3 n = p - top - vec3(0, .19, -.03);
  shirt = blend(shirt, length(vec2(length(n.xz) - .17, n.y)) - .065, .03);

  shirt = max(shirt, top.y - .47 - p.y); // a straight hem

  float hands = min(length(p - hand[0]), length(p - hand[1])) - .085;
  float legs = blend(leg(p, hips - vec3(.105, 0, 0), knee[0], foot[0]),
                     leg(p, hips + vec3(.105, 0, 0), knee[1], foot[1]), .03);
  legs = blend(legs, ball(p - hips + vec3(0, .02, 0), vec3(.205, .13, .17)), .04);
  float shoes = min(shoe(p, foot[0]), shoe(p, foot[1]));

  vec2 d = closer(vec2(head, HEAD), vec2(hair, HAIR));
  d = closer(d, closer(vec2(shirt, HOODIE), vec2(hands, SKIN)));
  d = closer(d, closer(vec2(legs, JEANS), vec2(shoes, SHOES)));

  // The cape hangs from a collar around his neck.
  vec3 c = p - top - vec3(0, .15, -.02);
  float collar = length(vec2(length(c.xz) - .2, c.y)) - .058;
  // It stays behind his back, so most of the time the body is closer and it can be skipped.
  d = closer(d, vec2(p.z + .15 < d.x ? blend(cloth(p), collar, .06) : collar, CAPE));
  if (laptop < .02) return d;
  vec3 base = p - vec3(0, .72, .38), lid = base - vec3(0, .01, .13);
  lid.yz = mat2(.995, -.1, .1, .995) * lid.yz;
  return closer(d, vec2(min(box(base, vec3(.2, .004, .13) * laptop), box(lid - vec3(0, .14, 0) * laptop, vec3(.2, .13, .002) * laptop)), LAPTOP));
}

// Which way the surface faces, and in w how much room is in front of it, for shade in
// the creases. One loop, so the browser prepares map() once here instead of five times.
vec4 normal(vec3 p) {
  vec3 n = vec3(0);
  float far = 0.;
  for (int i = min(int(size), 0); i < 5; i++) {
    vec3 e = vec3(((i + 3) >> 1) & 1, (i >> 1) & 1, i & 1) * 2. - 1.;
    if (i == 4) n = normalize(n);
    far = map(p + (i < 4 ? e * .004 : n * .1)).x;
    if (i < 4) n += e * far;
  }
  return vec4(n, far);
}

float stroke(vec2 p, vec2 a, vec2 b) {
  vec2 ab = b - a;
  return length(p - a - ab * clamp(dot(p - a, ab) / dot(ab, ab), 0., 1.));
}
float fill(float d) { return smoothstep(.007, -.007, d); }

const vec3 skin = vec3(.87, .63, .48), dark = vec3(.15, .10, .085), cream = vec3(.93, .91, .86);

vec3 face(vec3 h) {
  vec3 c = skin;
  if (h.z < -.02) return c;
  float x = abs(h.x);
  c = mix(c, vec3(.92, .43, .34), .35 * exp(-dot(vec2(x - .225, h.y + .06), vec2(x - .225, h.y + .06)) * 160.));
  c = mix(c, dark * 1.35, .92 * fill(h.y + .19 - 1.55 * x * x - .07 * exp(-h.x * h.x * 90.)));
  if (open < 0.) c = mix(c, vec3(.35, .08, .07), fill(length(h.xy + vec2(0, .228)) - .036));
  else c = mix(c, cream, fill(max(h.y + .19, -h.y - .275 + 7. * x * x)));
  c = mix(c, dark, fill(max(abs(h.y - .125 + 1.6 * (x - .13) * (x - .13)) - .016, abs(x - .13) - .07)));
  vec2 eye = vec2(x - .13, h.y - .015);
  if (open < 0.) { // knocked out: crosses for eyes
    float cross = min(stroke(eye, vec2(-.034), vec2(.034)), stroke(eye, vec2(-.034, .034), vec2(.034, -.034)));
    return mix(c, vec3(.05, .035, .03), fill(cross - .012));
  }
  c = mix(c, vec3(.05, .035, .03), fill((length(eye / vec2(.037, max(.052 * open, .009))) - 1.) * .035));
  vec2 glint = vec2(h.x - sign(h.x) * .13 - .012, h.y - .035);
  return mix(c, vec3(1), fill(length(glint) - .013) * step(.6, open));
}

vec3 paint(vec3 p, float m) {
  if (m == HEAD) return face(headSpace(p));
  if (m == SKIN) return skin;
  if (m == HAIR) return dark;
  if (m == JEANS) return vec3(.33, .42, .60);
  if (m == SHOES) return cream;
  if (m == CAPE) return vec3(.76, .10, .13);
  if (m == LAPTOP) return mix(vec3(.60, .61, .64), vec3(.98, .47, .22), p.z > .47 ? fill(length(p.xy - vec2(0, .87)) - .05) : 0.);
  vec3 q = p - chest();
  float prompt = min(min(stroke(q.xy, vec2(-.11, .05), vec2(-.045, -.005)), stroke(q.xy, vec2(-.045, -.005), vec2(-.11, -.06))),
                     stroke(q.xy, vec2(.0, -.065), vec2(.1, -.065)));
  return mix(vec3(.98, .47, .22), cream, q.z > .1 ? fill(prompt - .018) : 0.);
}

void main() {
  vec2 at = (gl_FragCoord.xy / size - .5) * 2.9 + vec2(0, 1.05);
  vec3 mid = vec3(0, 1, 0);
  color = vec4(0);
  if (length(at - mid.xy) > 1.42) return;

  // Multiplying from the left undoes the turn, so the body itself stays put.
  vec3 eye = (vec3(at, 2) - mid) * turn + mid, ray = vec3(0, 0, -1) * turn;
  float t = .6, miss = 1e3, m = 0.;
  for (int i = 0; i < 72 && t < 3.4; i++) {
    vec2 d = map(eye + ray * t);
    miss = min(miss, d.x);
    if (d.x < .003) { m = d.y; break; }
    t += d.x * .85;
  }

  // Rays that only just miss draw a cream edge, so he looks like a cut-out sticker.
  float edge = 2.9 / size;
  if (m == 0.) {
    color = vec4(cream, 1) * smoothstep(.036 + edge, .036 - edge, miss);
    return;
  }

  vec3 p = eye + ray * t;
  vec4 body = normal(p);
  vec3 n = turn * body.xyz;
  vec3 sun = normalize(vec3(-.45, .8, .7));
  float light = .5 + .5 * dot(n, sun);
  float crease = clamp(body.w / .1, 0., 1.);
  vec3 c = paint(p, m) * mix(vec3(.38, .35, .42), vec3(1.14, 1.08, 1.), light * light) * mix(.62, 1., crease);
  c += pow(max(dot(n, normalize(sun + vec3(0, 0, 1))), 0.), 26.) * .16;
  c += pow(1. - max(n.z, 0.), 3.) * .3 * vec3(1, .85, .72);
  color = vec4(c, 1);
}`;

type Point = [x: number, y: number, z: number];
type Side = { elbow: Point; hand: Point; knee: Point; foot: Point };

// A pose is one flat list of numbers, so springs can ease every joint the same
// way. Arms are measured from the shoulder, legs from the ground.
function pose(drop: number, lean: number, right: Side, left: Partial<Side> = {}) {
  const both = (["elbow", "hand", "knee", "foot"] as const).flatMap((joint) => {
    const [x, y, z] = left[joint] ?? right[joint];
    return [-x, y, z, ...right[joint]];
  });
  return [drop, 0, lean, ...both];
}

const relaxed: Side = {
  elbow: [0.12, -0.23, 0],
  hand: [0.15, -0.46, 0.1],
  knee: [0.13, 0.33, 0.03],
  foot: [0.14, 0.06, 0],
};

// Sitting on a line, hands on the edge. The legs swing in mini-sneh.tsx.
const seated: Side = {
  elbow: [0.2, -0.24, -0.08],
  hand: [0.23, -0.52, 0.02],
  knee: [0.13, 0.56, 0.3],
  foot: [0.15, 0.15, 0.35],
};

export const POSES = {
  stand: pose(0, 0, relaxed),
  crouch: pose(0.24, 0.14, {
    elbow: [0.18, -0.14, -0.18],
    hand: [0.26, -0.28, -0.36],
    knee: [0.22, 0.28, 0.22],
    foot: [0.15, 0.06, 0],
  }),
  fly: pose(-0.04, 0, {
    elbow: [0.26, 0.1, 0.02],
    hand: [0.47, 0.32, 0.06],
    knee: [0.18, 0.36, 0.1],
    foot: [0.24, 0.13, -0.1],
  }),
  tuck: pose(0.02, 0.1, {
    elbow: [0.2, -0.12, 0.16],
    hand: [0.16, -0.3, 0.36],
    knee: [0.17, 0.56, 0.3],
    foot: [0.15, 0.32, 0.12],
  }),
  flop: pose(0, 0, {
    elbow: [0.27, 0.06, -0.06],
    hand: [0.5, 0.12, -0.12],
    knee: [0.17, 0.5, 0.24],
    foot: [0.19, 0.24, -0.1],
  }),
  giggle: pose(0.06, 0.12, {
    elbow: [0.2, -0.2, 0.08],
    hand: [-0.09, -0.4, 0.24],
    knee: [0.1, 0.33, 0.12],
    foot: [0.13, 0.06, 0],
  }),
  shoe: pose(0.03, 0.12, {
    ...relaxed,
    elbow: [0.16, -0.3, 0.2],
    hand: [-0.02, -0.56, 0.36],
    knee: [0.2, 0.52, 0.3],
    foot: [0.12, 0.38, 0.26],
  }, { ...relaxed, elbow: [0.28, 0.02, 0], hand: [0.48, 0.18, 0.04] }),
  sit: pose(0, 0.03, seated),
  type: pose(0, 0.05, { ...seated, elbow: [0.17, -0.27, 0.06], hand: [-0.08, -0.31, 0.36] }),
  // Drawn upside down, so up here means towards the ground.
  headstand: pose(0, 0, {
    elbow: [0.34, 0.3, 0.1],
    hand: [0.42, 0.78, 0.16],
    knee: [0.13, 0.33, 0.03],
    foot: [0.16, 0.05, 0],
  }),
  hang: pose(-0.03, 0, {
    elbow: [0.27, 0.4, 0.04],
    hand: [0.1, 0.95, 0.08],
    knee: [0.13, 0.36, 0.06],
    foot: [0.14, 0.13, -0.12],
  }),
  // Flying: one fist ahead, the other arm back, legs trailing.
  soar: pose(-0.04, 0.04, {
    elbow: [0.23, 0.38, 0.12],
    hand: [0.17, 0.88, 0.2],
    knee: [0.1, 0.33, 0],
    foot: [0.1, 0.06, -0.12],
  }, { elbow: [0.17, -0.2, -0.04], hand: [0.16, -0.42, 0.06], knee: [0.1, 0.38, 0.12], foot: [0.1, 0.17, -0.08] }),
  waveIn: pose(0, 0, { ...relaxed, elbow: [0.25, 0.02, 0.06], hand: [0.26, 0.29, 0.12] }, relaxed),
  waveOut: pose(0, 0, { ...relaxed, elbow: [0.25, 0.02, 0.06], hand: [0.47, 0.22, 0.12] }, relaxed),
};

// How far his head tips towards the viewer, so he is seen slightly from above.
const NOD = 0.12;

// Turn left or right, nod, then roll, as the 3x3 matrix WebGL expects.
function rotation(yaw: number, nod: number, roll: number) {
  const [sy, cy, sx, cx] = [Math.sin(yaw), Math.cos(yaw), Math.sin(nod), Math.cos(nod)];
  const [sz, cz] = [Math.sin(roll), Math.cos(roll)];
  const a = [cy, 0, sy];
  const b = [sx * sy, cx, -sx * cy];
  const c = [-cx * sy, sx, cx * cy];
  return [0, 1, 2].flatMap((i) => [cz * a[i] - sz * b[i], sz * a[i] + cz * b[i], c[i]]);
}

export type Look = {
  yaw: number;
  roll: number;
  headYaw: number;
  headNod: number;
  headRoll: number;
  open: number; // eyes: 1 open, 0 shut, below 0 knocked out
  laptop: number; // on his lap: 0 none, 1 full size
  cape: number[]; // five points from createCape
};

// The cape is a chain of points with weight and air drag, hung from his shoulders.
// It knows where he is on the page, so it streams, swings and settles by itself.
export function createCape() {
  const LINK = 0.23;
  let points: Point[] = [];
  let speeds: Point[] = [];
  let clock = 0;

  // x and y are where he stands in his own units, y up. Breeze is wind while he is
  // still, and floor is where the cloth comes to rest when he lies down.
  return (
    seconds: number,
    joints: ArrayLike<number>,
    look: Pick<Look, "yaw" | "roll">,
    x: number,
    y: number,
    breeze: number,
    floor = -Infinity,
  ) => {
    const m = rotation(look.yaw, NOD, look.roll);
    // Between his own space and the page. He turns around the point (0, 1, 0).
    const toPage = ([a, b, c]: Point): Point => [
      m[0] * a + m[3] * (b - 1) + m[6] * c + x,
      m[1] * a + m[4] * (b - 1) + m[7] * c + y + 1,
      m[2] * a + m[5] * (b - 1) + m[8] * c,
    ];
    const toBody = ([a, b, c]: Point): Point => {
      const [dx, dy] = [a - x, b - y - 1];
      return [
        m[0] * dx + m[1] * dy + m[2] * c,
        m[3] * dx + m[4] * dy + m[5] * c + 1,
        m[6] * dx + m[7] * dy + m[8] * c,
      ];
    };

    const neck = toPage([joints[1], 1.15 - joints[0], joints[2] - 0.19]);
    const last = points[0] ?? neck;
    const moved = Math.hypot(neck[0] - last[0], neck[1] - last[1], neck[2] - last[2]);
    if (!points.length || moved > 2.5) {
      points = [0, 1, 2, 3, 4].map((i) => [neck[0], neck[1] - LINK * i, neck[2]]);
      speeds = points.map(() => [0, 0, 0]);
    }

    const STEPS = 3;
    const dt = Math.max(seconds, 0.001) / STEPS;
    const wind = Math.min(moved / (dt * STEPS), 9) * 2.4 + breeze;
    const start = points[0];
    let motion = 0;
    for (let step = 1; step <= STEPS; step++) {
      clock += dt;
      points[0] = [0, 1, 2].map((k) => start[k] + ((neck[k] - start[k]) * step) / STEPS) as Point;
      for (let i = 1; i < 5; i++) {
        const old = points[i];
        const flutter = wind * Math.sin(clock * 19 - i * 1.5);
        const push = [flutter * m[6] + wind * 0.3 * Math.sin(clock * 11 - i), flutter * m[7] - 14, flutter * m[8]];
        const next = old.map((value, k) => {
          speeds[i][k] = (speeds[i][k] + push[k] * dt) * Math.exp(-5 * dt);
          return value + speeds[i][k] * dt;
        });
        // Cloth does not stretch or fold sharply, and it stays behind his back and hair.
        const up = points[i - 1];
        if (i > 1) next.forEach((value, k) => (next[k] += (2 * up[k] - points[i - 2][k] - value) * 0.14));
        const pull = LINK / (Math.hypot(next[0] - up[0], next[1] - up[1], next[2] - up[2]) || 1);
        const own = toBody([0, 1, 2].map((k) => up[k] + (next[k] - up[k]) * pull) as Point);
        const hair = Math.min(1, Math.max(0, (own[1] - 1.1) / 0.3));
        const over = toBody(up)[0];
        own[0] = Math.min(over + 0.1, Math.max(over - 0.1, own[0]));
        own[2] = Math.min(own[2], -0.24 - 0.25 * hair);
        points[i] = toPage(own);
        points[i][1] = Math.max(points[i][1], floor);
        speeds[i] = points[i].map((value, k) => (value - old[k]) / dt) as Point;
        motion = Math.max(motion, Math.hypot(...speeds[i]));
      }
    }
    return { points: points.flatMap(toBody), moving: motion > 0.06 };
  };
}

// Returns a function that draws one frame, or null if the browser can't.
export async function createFigure(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    powerPreference: "low-power",
    failIfMajorPerformanceCaveat: true, // without a real graphics card he stays home
  });
  const program = gl?.createProgram();
  if (!gl || !program) return null;

  const corners = `#version 300 es
    void main() { gl_Position = vec4(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1, 0, 1); }`;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, corners],
    [gl.FRAGMENT_SHADER, SHADER],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);

  // Wait for the graphics card without freezing the page.
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  while (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
    if (gl.isContextLost()) return null;
    await new Promise((resolve) => setTimeout(resolve, 40));
  }
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const slots = {
    ...{ size: at("size"), drop: at("drop"), open: at("open"), laptop: at("laptop") },
    ...{ lean: at("lean"), turn: at("turn"), look: at("look"), cape: at("cape") },
    joints: ["elbow", "hand", "knee", "foot"].map(at),
  };

  return (joints: ArrayLike<number>, look: Look) => {
    const [drop, leanX, leanZ] = [joints[0], joints[1], joints[2]];
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(slots.size, canvas.width);
    gl.uniform1f(slots.drop, drop);
    gl.uniform1f(slots.open, look.open);
    gl.uniform1f(slots.laptop, look.laptop);
    gl.uniform2f(slots.lean, leanX, leanZ);
    gl.uniformMatrix3fv(slots.turn, false, rotation(look.yaw, NOD, look.roll));
    gl.uniformMatrix3fv(slots.look, false, rotation(look.headYaw, look.headNod, look.headRoll));
    gl.uniform3fv(slots.cape, look.cape);
    slots.joints.forEach((slot, joint) => {
      const pair = [0, 1, 2, 3, 4, 5].map((i) => joints[3 + joint * 6 + i]);
      if (joint < 2) {
        for (const [i, side] of [-1, 1].entries()) {
          pair[i * 3] += leanX + side * 0.19;
          pair[i * 3 + 1] += 1.1 - drop;
          pair[i * 3 + 2] += leanZ;
        }
      }
      gl.uniform3fv(slot, pair);
    });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
