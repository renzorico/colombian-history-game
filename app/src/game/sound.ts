// Tiny synthesized sounds (Web Audio): no audio files, no licences to track.
const STORAGE_KEY = "expedicion.sonido";

type Nota = readonly [frecuencia: number, inicio: number, duracion: number];

const SONIDOS: Record<"paso" | "pista" | "rara" | "legendaria" | "error" | "resuelto", readonly Nota[]> = {
  paso: [[660, 0, 0.05]],
  pista: [[523, 0, 0.12], [784, 0.09, 0.2]],
  rara: [[523, 0, 0.1], [659, 0.08, 0.1], [988, 0.16, 0.28]],
  legendaria: [[523, 0, 0.12], [659, 0.1, 0.12], [784, 0.2, 0.12], [1047, 0.3, 0.5]],
  error: [[220, 0, 0.18]],
  resuelto: [[392, 0, 0.2], [523, 0.15, 0.2], [659, 0.3, 0.2], [784, 0.45, 0.7]],
};

let contexto: AudioContext | null = null;

export function sonidoActivo(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSonido(activo: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, activo ? "on" : "off");
  } catch {
    // Storage blocked: the setting lasts for this page only.
  }
}

export function sonar(nombre: keyof typeof SONIDOS, volumen = 0.08): void {
  if (!sonidoActivo()) return;
  try {
    contexto ??= new AudioContext();
    const ahora = contexto.currentTime;
    for (const [frecuencia, inicio, duracion] of SONIDOS[nombre]) {
      const osc = contexto.createOscillator();
      const gain = contexto.createGain();
      osc.type = "triangle";
      osc.frequency.value = frecuencia;
      gain.gain.setValueAtTime(0, ahora + inicio);
      gain.gain.linearRampToValueAtTime(volumen, ahora + inicio + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, ahora + inicio + duracion);
      osc.connect(gain).connect(contexto.destination);
      osc.start(ahora + inicio);
      osc.stop(ahora + inicio + duracion + 0.05);
    }
  } catch {
    // Audio unavailable: the game works silently.
  }
}
