// Procedural audio (Web Audio): ambient beds per scene, a Season 1 theme, and impact sounds.
// Nothing is sampled, so there are no licences to track. The theme is evocative, not a claim
// about what music sounded like 12,000 years ago.
import { sonidoActivo } from "../game/sound";

type Ambiente = "museo" | "viento" | "fuego" | "silencio";

const VOLUMEN_AMBIENTE = 0.06;
const VOLUMEN_MUSICA = 0.045;
const FUNDIDO_S = 1.6;
// Pentatonic notes (Hz) for the bone-flute-like motif.
const ESCALA = [293.66, 329.63, 392.0, 440.0, 523.25, 587.33];

let ctx: AudioContext | null = null;
let maestro: GainNode | null = null;
let capaActual: { nombre: Ambiente; gain: GainNode; parar: () => void } | null = null;
let musica: { gain: GainNode; timer: number } | null = null;

function contexto(): AudioContext | null {
  if (!sonidoActivo()) return null;
  try {
    ctx ??= new AudioContext();
    if (!maestro) {
      maestro = ctx.createGain();
      maestro.gain.value = 1;
      maestro.connect(ctx.destination);
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function ruido(c: AudioContext, segundos: number): AudioBuffer {
  const buffer = c.createBuffer(1, Math.floor(c.sampleRate * segundos), c.sampleRate);
  const datos = buffer.getChannelData(0);
  let ultimo = 0;
  for (let i = 0; i < datos.length; i++) {
    // Brown-ish noise: softer than white, closer to wind.
    ultimo = (ultimo + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    datos[i] = ultimo * 3.5;
  }
  return buffer;
}

function crearViento(c: AudioContext, salida: GainNode): () => void {
  const fuente = c.createBufferSource();
  fuente.buffer = ruido(c, 4);
  fuente.loop = true;
  const filtro = c.createBiquadFilter();
  filtro.type = "lowpass";
  filtro.frequency.value = 500;
  const lfo = c.createOscillator();
  const lfoGain = c.createGain();
  lfo.frequency.value = 0.08;
  lfoGain.gain.value = 260;
  lfo.connect(lfoGain).connect(filtro.frequency);
  fuente.connect(filtro).connect(salida);
  fuente.start();
  lfo.start();
  return () => {
    fuente.stop();
    lfo.stop();
  };
}

function crearFuego(c: AudioContext, salida: GainNode): () => void {
  const base = crearViento(c, salida);
  const timer = window.setInterval(() => {
    // Crackles: tiny filtered noise bursts at random.
    if (Math.random() < 0.55) {
      const chasquido = c.createBufferSource();
      chasquido.buffer = ruido(c, 0.05);
      const filtro = c.createBiquadFilter();
      filtro.type = "highpass";
      filtro.frequency.value = 1800 + Math.random() * 2000;
      const g = c.createGain();
      g.gain.value = 0.6 + Math.random();
      chasquido.connect(filtro).connect(g).connect(salida);
      chasquido.start();
    }
  }, 140);
  return () => {
    base();
    window.clearInterval(timer);
  };
}

function crearMuseo(c: AudioContext, salida: GainNode): () => void {
  const osc = c.createOscillator();
  osc.type = "sine";
  osc.frequency.value = 60;
  const g = c.createGain();
  g.gain.value = 0.25;
  osc.connect(g).connect(salida);
  osc.start();
  return () => osc.stop();
}

/** Crossfade to the ambient bed of a scene. */
export function ambiente(nombre: Ambiente): void {
  const c = contexto();
  if (!c || !maestro || capaActual?.nombre === nombre) return;
  const ahora = c.currentTime;
  if (capaActual) {
    const vieja = capaActual;
    vieja.gain.gain.cancelScheduledValues(ahora);
    vieja.gain.gain.setValueAtTime(vieja.gain.gain.value, ahora);
    vieja.gain.gain.linearRampToValueAtTime(0, ahora + FUNDIDO_S);
    window.setTimeout(vieja.parar, FUNDIDO_S * 1000 + 100);
    capaActual = null;
  }
  if (nombre === "silencio") return;
  const gain = c.createGain();
  gain.gain.value = 0;
  gain.connect(maestro);
  gain.gain.linearRampToValueAtTime(VOLUMEN_AMBIENTE, ahora + FUNDIDO_S);
  const parar = nombre === "viento" ? crearViento(c, gain) : nombre === "fuego" ? crearFuego(c, gain) : crearMuseo(c, gain);
  capaActual = { nombre, gain, parar };
}

/** A soft, sparse pentatonic motif with a breathy tone: the Season 1 theme. */
export function musicaTemporada(activa: boolean): void {
  const c = contexto();
  if (!activa || !c || !maestro) {
    if (musica) {
      window.clearInterval(musica.timer);
      musica.gain.gain.linearRampToValueAtTime(0, (ctx?.currentTime ?? 0) + FUNDIDO_S);
      musica = null;
    }
    return;
  }
  if (musica) return;
  const gain = c.createGain();
  gain.gain.value = VOLUMEN_MUSICA;
  gain.connect(maestro);
  let paso = 0;
  const tocar = () => {
    if (!ctx) return;
    const t = ctx.currentTime;
    const frase = [0, 2, 3, 2, 4, 3, 1, 0];
    const nota = ESCALA[(frase[paso % frase.length] ?? 0) + (paso % 16 >= 8 ? 1 : 0)] ?? 293.66;
    paso++;
    if (paso % 4 === 3) return; // breathing space
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = nota;
    const vibrato = ctx.createOscillator();
    const vibratoGain = ctx.createGain();
    vibrato.frequency.value = 5;
    vibratoGain.gain.value = 3;
    vibrato.connect(vibratoGain).connect(osc.frequency);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(1, t + 0.12);
    env.gain.exponentialRampToValueAtTime(0.001, t + 1.6);
    osc.connect(env).connect(gain);
    osc.start(t);
    vibrato.start(t);
    osc.stop(t + 1.7);
    vibrato.stop(t + 1.7);
  };
  musica = { gain, timer: window.setInterval(tocar, 900) };
}

/** Stone on stone. `limpio` = a flake came off; otherwise a dull bounce. */
export function golpe(limpio: boolean): void {
  const c = contexto();
  if (!c || !maestro) return;
  const fuente = c.createBufferSource();
  fuente.buffer = ruido(c, limpio ? 0.09 : 0.14);
  const filtro = c.createBiquadFilter();
  filtro.type = "bandpass";
  filtro.frequency.value = limpio ? 3200 : 380;
  filtro.Q.value = limpio ? 4 : 1.5;
  const g = c.createGain();
  g.gain.setValueAtTime(limpio ? 2.4 : 1.6, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + (limpio ? 0.12 : 0.2));
  fuente.connect(filtro).connect(g).connect(maestro);
  fuente.start();
}

/** Silence everything at once (mute toggle). */
export function callarTodo(): void {
  ambiente("silencio");
  musicaTemporada(false);
}
