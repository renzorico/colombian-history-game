// Fog of war for the atlas: unexplored land is drained of colour (a neutral layer blended with
// mix-blend-mode: color, so the relief stays fully readable in greyscale), and investigated places
// bloom back into colour through soft-edged clearings. Works with 3D pitch: every point goes
// through map.project().
import type { Map as MapLibreMap } from "maplibre-gl";

export interface Claro {
  readonly id: string;
  readonly lon: number;
  readonly lat: number;
  readonly radioKm: number;
  readonly nacio: number; // performance.now(); 0 = already open
}

const KM_POR_GRADO = 111.32;
const APERTURA_MS = 2600;
const VELO = "rgba(128, 128, 128, 0.92)"; // neutral grey: only its (zero) saturation matters

const suave = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(1 - t, 4));

export class Bruma {
  private readonly canvas = document.createElement("canvas");
  private readonly ctx: CanvasRenderingContext2D;
  private claros: Claro[] = [];
  private frame = 0;
  private activa = true;

  constructor(private readonly map: MapLibreMap) {
    const ctx = this.canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D not available");
    this.ctx = ctx;
    this.canvas.className = "bruma";
    this.canvas.style.mixBlendMode = "color";
    map.getCanvasContainer().insertBefore(this.canvas, map.getCanvas().nextSibling);
    map.on("render", this.dibujar);
    map.on("resize", this.dibujar);
  }

  setClaros(claros: Claro[]): void {
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.claros = reducido ? claros.map((c) => ({ ...c, nacio: 0 })) : claros;
    this.animar();
  }

  /** Lift the whole veil (after the investigation is solved, the season is explored). */
  setActiva(activa: boolean): void {
    this.activa = activa;
    this.dibujar();
  }

  destruir(): void {
    cancelAnimationFrame(this.frame);
    this.map.off("render", this.dibujar);
    this.map.off("resize", this.dibujar);
    this.canvas.remove();
  }

  private animar = (): void => {
    cancelAnimationFrame(this.frame);
    const tick = () => {
      this.dibujar();
      const ahora = performance.now();
      if (this.claros.some((c) => c.nacio > 0 && ahora - c.nacio < APERTURA_MS)) this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  };

  private dibujar = (): void => {
    const { clientWidth: ancho, clientHeight: alto } = this.map.getContainer();
    const ratio = window.devicePixelRatio || 1;
    if (this.canvas.width !== ancho * ratio || this.canvas.height !== alto * ratio) {
      this.canvas.width = ancho * ratio;
      this.canvas.height = alto * ratio;
      this.canvas.style.width = `${ancho}px`;
      this.canvas.style.height = `${alto}px`;
    }
    const c = this.ctx;
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    c.globalCompositeOperation = "source-over";
    c.clearRect(0, 0, ancho, alto);
    if (!this.activa) return;
    c.fillStyle = VELO;
    c.fillRect(0, 0, ancho, alto);

    const ahora = performance.now();
    c.globalCompositeOperation = "destination-out";
    for (const claro of this.claros) {
      const centro = this.map.project([claro.lon, claro.lat]);
      const dLon = claro.radioKm / (KM_POR_GRADO * Math.cos((claro.lat * Math.PI) / 180));
      const borde = this.map.project([claro.lon + dLon, claro.lat]);
      const progreso = claro.nacio === 0 ? 1 : suave(Math.min(1, (ahora - claro.nacio) / APERTURA_MS));
      const radio = Math.hypot(borde.x - centro.x, borde.y - centro.y) * progreso;
      if (radio < 1) continue;
      // Soft edge: fully clear in the middle, fading into the veil.
      const g = c.createRadialGradient(centro.x, centro.y, radio * 0.35, centro.x, centro.y, radio);
      g.addColorStop(0, "rgba(0,0,0,1)");
      g.addColorStop(0.7, "rgba(0,0,0,0.85)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g;
      c.beginPath();
      c.arc(centro.x, centro.y, radio, 0, Math.PI * 2);
      c.fill();
    }
    c.globalCompositeOperation = "source-over";
  };
}
