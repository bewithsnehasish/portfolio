// The site's sounds, made on the fly so no audio files ship. Taps are a short
// knock of filtered noise over a low thump, like a key on a wooden desk. Notes
// are a soft marimba in one five-note scale, so any two of them sound fine together.

let studio: { ac: AudioContext; out: AudioNode; noise: AudioBuffer } | null = null;

function openStudio() {
  if (studio) return studio;
  const ac = new AudioContext();
  const seconds = (length: number) => Math.ceil(ac.sampleRate * length);

  const noise = ac.createBuffer(1, seconds(0.5), ac.sampleRate);
  noise.getChannelData(0).forEach((_, i, data) => (data[i] = Math.random() * 2 - 1));

  // A small room: a third of a second of fading noise, slightly different per ear.
  const room = ac.createBuffer(2, seconds(0.35), ac.sampleRate);
  for (const channel of [0, 1]) {
    room.getChannelData(channel).forEach((_, i, data) => {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
    });
  }

  const out = ac.createGain();
  const warm = new BiquadFilterNode(ac, { type: "lowpass", frequency: 5200, Q: 0.4 });
  const echo = new ConvolverNode(ac, { buffer: room });
  const wet = new GainNode(ac, { gain: 0.16 });
  out.connect(warm).connect(ac.destination);
  warm.connect(echo).connect(wet).connect(ac.destination);

  studio = { ac, out, noise };
  return studio;
}

type Part = { at?: number; gain: number; length: number };

// Every part starts and ends at silence, so nothing clicks.
function part({ at = 0, gain, length }: Part) {
  const { ac, out } = openStudio();
  const start = ac.currentTime + at;
  const level = ac.createGain();
  level.gain.setValueAtTime(0, start);
  level.gain.linearRampToValueAtTime(gain, start + 0.002);
  level.gain.exponentialRampToValueAtTime(0.0001, start + length);
  level.connect(out);
  return { ac, level, start, stop: start + length + 0.02 };
}

function tone(from: number, to: number, shape: Part) {
  const { ac, level, start, stop } = part(shape);
  const osc = ac.createOscillator();
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + shape.length);
  osc.connect(level);
  osc.start(start);
  osc.stop(stop);
}

function knock(pitch: number, shape: Part) {
  const { ac, level, start, stop } = part(shape);
  const source = new AudioBufferSourceNode(ac, { buffer: openStudio().noise });
  source.connect(new BiquadFilterNode(ac, { type: "bandpass", frequency: pitch, Q: 1.1 })).connect(level);
  source.start(start, Math.random() * 0.2);
  source.stop(stop);
}

// Note 0 is middle C; every fifth note is an octave higher.
function marimba(step: number, at = 0, gain = 0.11) {
  const semitones = Math.floor(step / 5) * 12 + [0, 2, 4, 7, 9][step % 5];
  const pitch = 261.63 * 2 ** (semitones / 12);
  tone(pitch, pitch, { at, gain, length: 0.45 });
  tone(pitch * 3.93, pitch * 3.93, { at, gain: gain * 0.22, length: 0.09 });
}

const vary = (value: number) => value * (0.94 + Math.random() * 0.12); // no two taps are equal

const kit = {
  press() {
    knock(vary(1700), { gain: 0.24, length: 0.022 });
    tone(vary(170), 90, { gain: 0.11, length: 0.055 });
  },
  release() {
    knock(vary(2500), { gain: 0.12, length: 0.014 });
    tone(vary(240), 150, { gain: 0.04, length: 0.035 });
  },
  pop: () => tone(vary(300), 820, { gain: 0.12, length: 0.09 }),
  hop: () => tone(vary(190), 430, { gain: 0.1, length: 0.16 }),
  land() {
    knock(vary(500), { gain: 0.16, length: 0.05 });
    tone(vary(120), 55, { gain: 0.13, length: 0.12 });
  },
  whoosh: () => [420, 760, 520].forEach((pitch, i) => knock(vary(pitch), { at: i * 0.14, gain: 0.24, length: 0.28 })),
  slide: () => knock(vary(2100), { gain: 0.12, length: 0.28 }),
  slip: () => tone(vary(880), 170, { gain: 0.08, length: 0.42 }),
  giggle: () =>
    [0, 1, 2, 3, 4].forEach((i) =>
      tone(vary(520), 800, { at: i * 0.12, gain: 0.07, length: 0.08 }),
    ),
  light() {
    marimba(7);
    marimba(9, 0.08);
  },
  dark() {
    marimba(8);
    marimba(5, 0.08);
  },
  copied() {
    marimba(8);
    marimba(11, 0.08);
  },
  refused() {
    tone(150, 95, { gain: 0.17, length: 0.09 });
    tone(150, 80, { at: 0.11, gain: 0.17, length: 0.13 });
  },
  off() {
    tone(900, 45, { gain: 0.14, length: 0.6 });
    [5, 7, 8, 10].forEach((step, i) => marimba(step, 0.75 + i * 0.1));
  },
  on: () => tone(60, 620, { gain: 0.1, length: 0.45 }),
};

const enabled = () => localStorage.getItem("sound") === "on";

export function play(name: keyof typeof kit) {
  if (!enabled()) return;
  void openStudio().ac.resume();
  kit[name]();
}

// One quiet note, for the things that can be played like an instrument.
export function playNote(step: number) {
  if (!enabled()) return;
  void openStudio().ac.resume();
  marimba(step, 0, 0.06);
}
