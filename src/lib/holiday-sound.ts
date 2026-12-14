// Jingle bell sounds synthesized with Web Audio, so no recorded audio files are needed.
let audio: AudioContext | null = null;

function context(): AudioContext {
  audio ??= new AudioContext();
  // iOS starts audio suspended until a tap; every caller runs from (or after) a tap.
  if (audio.state === "suspended") void audio.resume();
  return audio;
}

function bell(ctx: AudioContext, freq: number, at: number, volume: number) {
  // Inharmonic partials are what make a struck bell sound metallic rather than like a flute.
  for (const [ratio, amp] of [
    [1, 1],
    [2.76, 0.5],
    [5.4, 0.25],
  ]) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq * ratio;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume * amp, at + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.6 / ratio + 0.15);
    osc.connect(gain).connect(ctx.destination);
    osc.start(at);
    osc.stop(at + 0.9);
  }
}

function sleighShake(ctx: AudioContext, at: number) {
  for (let i = 0; i < 5; i++) {
    bell(ctx, 2600 + ((i * 397) % 900), at + i * 0.028, 0.05);
  }
}

export function playJingle() {
  const ctx = context();
  const t = ctx.currentTime + 0.02;
  for (let i = 0; i < 6; i++) sleighShake(ctx, t + i * 0.13);
}

// The opening of "Jingle Bells" (public-domain melody): E E E, E E E, E G C D E.
const MELODY: [number, number][] = [
  [659, 0], [659, 0.2], [659, 0.4],
  [659, 0.75], [659, 0.95], [659, 1.15],
  [659, 1.5], [784, 1.7], [523, 1.9], [587, 2.1], [659, 2.3],
];

export function playJingleBellsTune() {
  const ctx = context();
  const t = ctx.currentTime + 0.02;
  for (const [freq, offset] of MELODY) {
    bell(ctx, freq * 2, t + offset, 0.12);
    sleighShake(ctx, t + offset);
  }
}
