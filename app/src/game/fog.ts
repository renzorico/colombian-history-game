// The underdrawing: unexplored country is a graphite sketch (coast, rivers, hachured cordilleras)
// drawn on cool drawing paper over the watercolour map. Exploring paints it in:
//  - wet: the wash spreads softly past its final edge, pale at the rim;
//  - drying: the edge sharpens and a darker tide-line forms *inside* the wash, in the pigment of
//    what lies beneath (sap green over land, Prussian blue over sea).
// Lives inside MapLibre's canvas container, above the map canvas and below the markers.
import type { Map as MapLibreMap } from "maplibre-gl";
import type { FeatureCollection, Geometry } from "geojson";
import { CORDILLERAS } from "../data/relieve";

export interface Hueco {
  readonly id: string;
  readonly lon: number;
  readonly lat: number;
  readonly radioKm: number;
  readonly nacio: number; // performance.now() when painted; 0 = already dry (restored)
}

export interface Destino {
  readonly id: string;
  readonly lon: number;
  readonly lat: number;
}

type Punto = readonly [number, number];
type Anillo = Punto[];

const KM_PER_DEGREE = 111.32;
const BLOOM_MS = 1500;
const WET_MS = 3400;
const BLOT_MS = 1400;
const BLOT_KM = 16;
const EDGE_POINTS = 72;
const SIMPLIFY_DEGREES = 0.025;
const PAPER_TILE = 256;
const HACHURE_STEP_PX = 4.5;
export const PAPER = "#e7e9e8"; // cool drawing paper (B >= R): colour comes only from the washes
const GRAPHITE = "rgba(64, 68, 72, 0.78)";
const GRAPHITE_SOFT = "rgba(64, 68, 72, 0.4)";
const ROUTE_PENCIL = "rgba(169, 61, 41, 0.9)";
const TIDE_LAND = "78, 112, 68";
const TIDE_SEA = "31, 59, 92";
const VERMILION = "169, 61, 41";
// Fractal edge: several frequencies, like pigment creeping along paper fibres.
const EDGE_OCTAVES: readonly (readonly [frequency: number, amplitude: number])[] = [
  [3, 0.05], [5, 0.035], [8, 0.025], [13, 0.016], [21, 0.01], [34, 0.006],
];

function seeded(id: string): () => number {
  let h = 2166136261;
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

function paperTile(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = PAPER_TILE;
  canvas.height = PAPER_TILE;
  const t = canvas.getContext("2d");
  if (!t) return canvas;
  t.fillStyle = PAPER;
  t.fillRect(0, 0, PAPER_TILE, PAPER_TILE);
  const random = seeded("papel-de-dibujo");
  for (let i = 0; i < 2600; i++) {
    t.fillStyle = `rgba(50, 56, 60, ${random() * 0.06})`;
    t.fillRect(random() * PAPER_TILE, random() * PAPER_TILE, 1, 1 + random() * 1.5);
  }
  return canvas;
}

function simplificar(coords: number[][]): Anillo {
  const out: Anillo = [];
  for (const c of coords) {
    const lon = c[0];
    const lat = c[1];
    if (lon === undefined || lat === undefined) continue;
    const last = out[out.length - 1];
    if (!last || Math.abs(last[0] - lon) + Math.abs(last[1] - lat) > SIMPLIFY_DEGREES) out.push([lon, lat]);
  }
  return out;
}

function anillos(geometry: Geometry): Anillo[] {
  switch (geometry.type) {
    case "Polygon":
      return geometry.coordinates.map(simplificar);
    case "MultiPolygon":
      return geometry.coordinates.flatMap((p) => p.map(simplificar));
    case "LineString":
      return [simplificar(geometry.coordinates)];
    case "MultiLineString":
      return geometry.coordinates.map(simplificar);
    default:
      return [];
  }
}

const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function offscreen(): { canvas: HTMLCanvasElement; c: CanvasRenderingContext2D } {
  const canvas = document.createElement("canvas");
  const c = canvas.getContext("2d");
  if (!c) throw new Error("Canvas 2D not available");
  return { canvas, c };
}

export class Niebla {
  private readonly canvas = document.createElement("canvas");
  private readonly context: CanvasRenderingContext2D;
  private readonly papel: CanvasPattern | null;
  private readonly banda = offscreen(); // tide-line mask
  private readonly tinte = offscreen(); // mask tinted with a pigment
  private huecos: Hueco[] = [];
  private destinos: { destino: Destino; nacio: number }[] = [];
  private rutas: (readonly Punto[])[] = [];
  private costas: Anillo[] = [];
  private rios: Anillo[] = [];
  private frame = 0;

  constructor(private readonly map: MapLibreMap) {
    const context = this.canvas.getContext("2d");
    if (!context) throw new Error("Canvas 2D not available");
    this.context = context;
    this.papel = context.createPattern(paperTile(), "repeat");
    this.canvas.className = "niebla";
    map.getCanvasContainer().insertBefore(this.canvas, map.getCanvas().nextSibling);
    map.on("render", this.dibujar);
    map.on("resize", this.dibujar);
  }

  setGeografia(tierra: FeatureCollection, rios: FeatureCollection): void {
    this.costas = tierra.features.flatMap((f) => (f.geometry ? anillos(f.geometry) : []));
    this.rios = rios.features.flatMap((f) => (f.geometry ? anillos(f.geometry) : []));
    this.dibujar();
  }

  setHuecos(huecos: Hueco[]): void {
    this.huecos = reducedMotion() ? huecos.map((h) => ({ ...h, nacio: 0 })) : huecos;
    this.animar();
  }

  /** Routes the player can take now (pencilled) and their unknown ends (a pigment blot that spreads once). */
  setRutas(rutas: (readonly Punto[])[], destinos: Destino[]): void {
    this.rutas = rutas;
    const ahora = reducedMotion() ? 0 : performance.now();
    this.destinos = destinos.map(
      (destino) => this.destinos.find((d) => d.destino.id === destino.id) ?? { destino, nacio: ahora },
    );
    this.animar();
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
      const mojados = this.huecos.some((h) => h.nacio > 0 && ahora - h.nacio < WET_MS);
      const manchas = this.destinos.some((d) => d.nacio > 0 && ahora - d.nacio < BLOT_MS);
      if (mojados || manchas) this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  };

  private trazar(anillo: readonly Punto[], destino: Path2D | CanvasRenderingContext2D, cerrar: boolean): void {
    anillo.forEach((punto, i) => {
      const p = this.map.project([punto[0], punto[1]]);
      if (i === 0) destino.moveTo(p.x, p.y);
      else destino.lineTo(p.x, p.y);
    });
    if (cerrar) destino.closePath();
  }

  private pxPorKm(lat: number, lon: number): number {
    const a = this.map.project([lon, lat]);
    const b = this.map.project([lon + 1 / (KM_PER_DEGREE * Math.cos((lat * Math.PI) / 180)), lat]);
    return Math.abs(b.x - a.x);
  }

  /** Noise-edged blob: the shape a wash takes on paper. */
  private mancha(id: string, lon: number, lat: number, radio: number): Path2D {
    const random = seeded(id);
    const fases = EDGE_OCTAVES.map(() => random() * Math.PI * 2);
    const centro = this.map.project([lon, lat]);
    const path = new Path2D();
    for (let i = 0; i <= EDGE_POINTS; i++) {
      const a = (i / EDGE_POINTS) * Math.PI * 2;
      const ruido = EDGE_OCTAVES.reduce((s, [f, amp], k) => s + amp * Math.sin(f * a + (fases[k] ?? 0)), 0);
      const r = radio * (0.88 + ruido);
      if (i === 0) path.moveTo(centro.x + Math.cos(a) * r, centro.y + Math.sin(a) * r);
      else path.lineTo(centro.x + Math.cos(a) * r, centro.y + Math.sin(a) * r);
    }
    path.closePath();
    return path;
  }

  /** Hachures: short strokes falling down both flanks of each ridge, the corographic way to draw relief. */
  private hachuras(c: CanvasRenderingContext2D): void {
    c.lineCap = "round";
    for (const cordillera of CORDILLERAS) {
      const random = seeded(cordillera.nombre);
      const puntos = cordillera.cresta.map((p) => this.map.project([p[0], p[1]]));
      const medio = cordillera.cresta[Math.floor(cordillera.cresta.length / 2)] ?? cordillera.cresta[0];
      if (!medio) continue;
      const largo = cordillera.anchoKm * this.pxPorKm(medio[1], medio[0]);
      for (let s = 1; s < puntos.length; s++) {
        const a = puntos[s - 1];
        const b = puntos[s];
        if (!a || !b) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const tramo = Math.hypot(dx, dy);
        if (tramo < 1) continue;
        const nx = -dy / tramo;
        const ny = dx / tramo;
        for (let d = 0; d < tramo; d += HACHURE_STEP_PX) {
          const x = a.x + (dx * d) / tramo;
          const y = a.y + (dy * d) / tramo;
          for (const lado of [1, -1]) {
            const l = largo * (0.45 + random() * 0.55);
            const inicio = 2 + random() * 3;
            c.strokeStyle = `rgba(64, 68, 72, ${0.22 + random() * 0.3})`;
            c.lineWidth = 0.6 + random() * 0.6;
            c.beginPath();
            c.moveTo(x + nx * lado * inicio, y + ny * lado * inicio);
            c.lineTo(x + nx * lado * l + (random() - 0.5) * 2, y + ny * lado * l + (random() - 0.5) * 2);
            c.stroke();
          }
        }
      }
    }
  }

  private ajustar(canvas: HTMLCanvasElement, width: number, height: number, ratio: number): void {
    if (canvas.width !== width * ratio || canvas.height !== height * ratio) {
      canvas.width = width * ratio;
      canvas.height = height * ratio;
    }
  }

  private dibujar = (): void => {
    const { clientWidth: width, clientHeight: height } = this.map.getContainer();
    const ratio = window.devicePixelRatio || 1;
    this.ajustar(this.canvas, width, height, ratio);
    this.ajustar(this.banda.canvas, width, height, ratio);
    this.ajustar(this.tinte.canvas, width, height, ratio);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    const c = this.context;
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = 1;
    c.clearRect(0, 0, width, height);

    // 1. Paper. 2. Hachured cordilleras. 3. Graphite coast and rivers.
    c.fillStyle = this.papel ?? PAPER;
    c.fillRect(0, 0, width, height);
    this.hachuras(c);
    const tierra = new Path2D();
    for (const anillo of this.costas) this.trazar(anillo, tierra, true);
    c.strokeStyle = GRAPHITE;
    c.lineWidth = 1.1;
    c.lineJoin = "round";
    c.stroke(tierra);
    c.strokeStyle = GRAPHITE_SOFT;
    c.lineWidth = 0.9;
    c.beginPath();
    for (const rio of this.rios) this.trazar(rio, c, false);
    c.stroke();

    // 4. Washes. Each hole: radius (with a soft overshoot while wet) and its humidity.
    const ahora = performance.now();
    const lavados = this.huecos.flatMap((hueco) => {
      const edad = hueco.nacio === 0 ? Infinity : ahora - hueco.nacio;
      const humedad = Math.max(0, 1 - edad / WET_MS);
      const radio = hueco.radioKm * this.pxPorKm(hueco.lat, hueco.lon) * easeOutExpo(Math.min(1, edad / BLOOM_MS)) * (1 + 0.05 * humedad);
      if (radio < 1) return [];
      const forma = (escala: number) => this.mancha(hueco.id, hueco.lon, hueco.lat, radio * escala);
      return [{ forma, humedad }];
    });

    // 4a. Cut the paper away: soft and spreading while wet, crisp once dry.
    c.fillStyle = "#000"; // destination-out erases by the fill's alpha: it must be opaque.
    c.globalCompositeOperation = "destination-out";
    for (const l of lavados) {
      c.globalAlpha = 0.45 + 0.35 * (1 - l.humedad);
      c.fill(l.forma(1.04));
      c.globalAlpha = 1;
      c.fill(l.forma(0.97 - 0.05 * l.humedad));
    }
    c.globalCompositeOperation = "source-over";

    // 4b. Tide-line: band between the union's edge and a shrunk union, so it sits inside the wash
    // and never inside an overlap. Wide and faint while wet, narrow and dark when dry.
    if (lavados.length > 0) {
      const b = this.banda.c;
      b.setTransform(ratio, 0, 0, ratio, 0, 0);
      b.globalCompositeOperation = "source-over";
      b.clearRect(0, 0, width, height);
      b.fillStyle = "#000";
      for (const l of lavados) b.fill(l.forma(0.97));
      b.globalCompositeOperation = "destination-out";
      for (const l of lavados) b.fill(l.forma(0.93 - 0.18 * l.humedad));
      const secado = 1 - Math.max(...lavados.map((l) => l.humedad));
      this.tenir(c, tierra, TIDE_LAND, 0.18 + 0.32 * secado, false, width, height, ratio);
      this.tenir(c, tierra, TIDE_SEA, 0.16 + 0.3 * secado, true, width, height, ratio);
    }

    // 5. Routes pencilled in vermilion, and their unknown ends soaking through as pigment.
    c.strokeStyle = ROUTE_PENCIL;
    c.lineWidth = 2.2;
    c.lineCap = "round";
    c.setLineDash([1, 7]);
    for (const ruta of this.rutas) {
      c.beginPath();
      this.trazar(ruta, c, false);
      c.stroke();
    }
    c.setLineDash([]);
    for (const { destino, nacio } of this.destinos) {
      const crecimiento = nacio === 0 ? 1 : easeOutExpo(Math.min(1, (ahora - nacio) / BLOT_MS));
      const radio = BLOT_KM * this.pxPorKm(destino.lat, destino.lon) * crecimiento;
      if (radio < 1) continue;
      const blot = this.mancha(`blot-${destino.id}`, destino.lon, destino.lat, radio);
      c.fillStyle = `rgba(${VERMILION}, 0.16)`;
      c.fill(blot);
      c.strokeStyle = `rgba(${VERMILION}, 0.45)`;
      c.lineWidth = 1.4;
      c.stroke(blot);
    }
  };

  /** Paint the tide-line mask in one pigment, only over land (or only over sea). */
  private tenir(
    c: CanvasRenderingContext2D,
    tierra: Path2D,
    rgb: string,
    alpha: number,
    mar: boolean,
    width: number,
    height: number,
    ratio: number,
  ): void {
    const t = this.tinte.c;
    t.setTransform(1, 0, 0, 1, 0, 0);
    t.globalCompositeOperation = "source-over";
    t.clearRect(0, 0, t.canvas.width, t.canvas.height);
    t.drawImage(this.banda.canvas, 0, 0);
    t.globalCompositeOperation = "source-in";
    t.fillStyle = `rgba(${rgb}, ${alpha})`;
    t.fillRect(0, 0, t.canvas.width, t.canvas.height);
    c.save();
    const zona = new Path2D();
    if (mar) zona.rect(0, 0, width, height);
    zona.addPath(tierra);
    c.clip(zona, mar ? "evenodd" : "nonzero");
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(this.tinte.canvas, 0, 0);
    c.restore();
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
}
