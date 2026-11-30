// The living map of a chapter: a watercolour plate under a graphite underdrawing (fog.ts),
// the champán (expedition boat), places, and routes painted wet as you travel.
import { useEffect, useRef, useState } from "react";
import type { Feature, FeatureCollection, LineString } from "geojson";
import { Map as MapLibreMap, Marker, NavigationControl, type GeoJSONSource } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Niebla, type Hueco } from "../../game/fog";
import { claveRuta, lugaresConocidos, puntosDeViaje, rutaEntre, vecinos, type Estado } from "../../game/state";
import type { Capitulo, LonLat } from "../../game/types";

const PLACE_REVEAL_KM = 78;
const TRAIL_REVEAL_KM = 30;
const TRAIL_STEP_KM = 12;
const MS_PER_JORNADA = 650;
const ROUTE_PADDING = 110;
const DRYING_MS = 2600;
// Watercolour washes (see styles/lamina.css for the palette law).
const COLORS = {
  sea: "#8eaabd",
  colombia: "#b6c47e",
  neighbour: "#d3cfae",
  coastEdge: "rgba(62, 92, 60, 0.55)",
  river: "#1f3b5c",
  wash: "#a93d29",
  ink: "#2b211b",
} as const;
const GRAIN_SIZE = 128;
const WASH_TILE = 512;
const LABEL_FLIP_PX = 170;
const SETTLE_PADDING = 70;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A wash is never flat: soft blotches of the same pigment, lighter and darker, as a pattern. */
function variacion(base: string, manchas: readonly string[], semilla: number): ImageData {
  const canvas = document.createElement("canvas");
  canvas.width = WASH_TILE;
  canvas.height = WASH_TILE;
  const c = canvas.getContext("2d");
  if (!c) return new ImageData(WASH_TILE, WASH_TILE);
  let seed = semilla;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  c.fillStyle = base;
  c.fillRect(0, 0, WASH_TILE, WASH_TILE);
  for (let i = 0; i < 46; i++) {
    const x = random() * WASH_TILE;
    const y = random() * WASH_TILE;
    const r = 40 + random() * 140;
    const color = manchas[Math.floor(random() * manchas.length)] ?? base;
    // Draw each blotch at the 9 wrapped positions so the tile repeats without seams.
    for (const dx of [-WASH_TILE, 0, WASH_TILE]) {
      for (const dy of [-WASH_TILE, 0, WASH_TILE]) {
        const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
        g.addColorStop(0, color);
        g.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = g;
        c.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
      }
    }
  }
  return c.getImageData(0, 0, WASH_TILE, WASH_TILE);
}

// The champán: the poled river boat with a palm-thatch roof that carried people up the Magdalena.
const CHAMPAN_SVG = `<svg class="champan" viewBox="0 0 46 30" aria-hidden="true">
  <path d="M2 21 C10 26 36 26 44 20 L41 24 C33 29 13 29 5 25 Z" fill="currentColor"/>
  <path d="M12 21 C14 13 30 12 34 20" fill="none" stroke="currentColor" stroke-width="1.6"/>
  <path d="M14 18 l3 -4 M19 15.5 l2 -3.5 M24.5 15 l1.5 -3.5 M29.5 16 l1 -3.2" stroke="currentColor" stroke-width="1.1"/>
  <path d="M38 3 L33 23" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
  <circle cx="37.6" cy="4.6" r="1.6" fill="currentColor"/>
</svg>`;

/** Paper grain for the watercolour washes, as a MapLibre pattern image. */
function grano(): ImageData {
  const canvas = document.createElement("canvas");
  canvas.width = GRAIN_SIZE;
  canvas.height = GRAIN_SIZE;
  const c = canvas.getContext("2d");
  if (!c) return new ImageData(GRAIN_SIZE, GRAIN_SIZE);
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 1600; i++) {
    c.fillStyle = `rgba(40, 50, 30, ${random() * 0.16})`;
    c.beginPath();
    c.arc(random() * GRAIN_SIZE, random() * GRAIN_SIZE, random() * 1.6, 0, Math.PI * 2);
    c.fill();
  }
  return c.getImageData(0, 0, GRAIN_SIZE, GRAIN_SIZE);
}

interface Props {
  readonly capitulo: Capitulo;
  readonly estado: Estado;
  readonly onViajar: (id: string) => void;
  readonly onLlegada: () => void;
  readonly onPaso?: () => void;
}

type Line = Feature<LineString>;

function linea(puntos: readonly LonLat[]): Line {
  return { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: puntos.map((p) => [...p]) } };
}

function coleccion(features: Line[]): FeatureCollection<LineString> {
  return { type: "FeatureCollection", features };
}

function km(a: LonLat, b: LonLat): number {
  const rad = Math.PI / 180;
  const dLat = (b[1] - a[1]) * rad;
  const dLon = (b[0] - a[0]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/** Point at fraction t (0..1) along a polyline, by distance. */
function puntoEn(puntos: readonly LonLat[], t: number): LonLat {
  const tramos = puntos.slice(1).map((p, i) => km(puntos[i] ?? p, p));
  const total = tramos.reduce((a, b) => a + b, 0);
  let restante = t * total;
  for (let i = 0; i < tramos.length; i++) {
    const largo = tramos[i] ?? 0;
    const a = puntos[i];
    const b = puntos[i + 1];
    if (!a || !b) break;
    if (restante <= largo || i === tramos.length - 1) {
      const f = largo === 0 ? 1 : Math.min(1, restante / largo);
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    }
    restante -= largo;
  }
  return puntos[puntos.length - 1] ?? [0, 0];
}

function muestras(puntos: readonly LonLat[]): LonLat[] {
  const total = puntos.slice(1).reduce((s, p, i) => s + km(puntos[i] ?? p, p), 0);
  const n = Math.max(1, Math.ceil(total / TRAIL_STEP_KM));
  return Array.from({ length: n + 1 }, (_, i) => puntoEn(puntos, i / n));
}

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

/** Wet: full colour and gloss at once. Dry: both fade over DRYING_MS. */
function mojar(instance: MapLibreMap, mojado: boolean): void {
  const transicion = { duration: mojado ? 0 : DRYING_MS, delay: 0 };
  instance.setPaintProperty("viaje", "line-opacity-transition", transicion);
  instance.setPaintProperty("viaje-brillo", "line-opacity-transition", transicion);
  instance.setPaintProperty("viaje", "line-opacity", mojado ? 0.9 : 0);
  instance.setPaintProperty("viaje-brillo", "line-opacity", mojado ? 0.75 : 0);
}

export default function ChapterMap({ capitulo, estado, onViajar, onLlegada, onPaso }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<MapLibreMap | null>(null);
  const niebla = useRef<Niebla | null>(null);
  const token = useRef<Marker | null>(null);
  const marcadores = useRef(new globalThis.Map<string, HTMLButtonElement>());
  const huecos = useRef(new globalThis.Map<string, Hueco>());
  const [listo, setListo] = useState(false);
  const numeroViaje = useRef(0);
  const faseAnterior = useRef(estado.fase);
  const callbacks = useRef({ onViajar, onLlegada, onPaso });
  callbacks.current = { onViajar, onLlegada, onPaso };

  function revelar(id: string, punto: LonLat, radioKm: number, animado = true): void {
    if (huecos.current.has(id)) return;
    huecos.current.set(id, { id, lon: punto[0], lat: punto[1], radioKm, nacio: animado ? performance.now() : 0 });
    niebla.current?.setHuecos([...huecos.current.values()]);
  }

  // Map, fog, token and place markers: created once per chapter.
  useEffect(() => {
    if (!container.current) return;
    const instance = new MapLibreMap({
      container: container.current,
      center: [...capitulo.vista.centro],
      zoom: capitulo.vista.zoom,
      minZoom: 4.5,
      maxZoom: 9,
      attributionControl: false,
      style: {
        version: 8,
        sources: {
          land: { type: "geojson", data: "/geo/land.geojson" },
          rios: { type: "geojson", data: "/geo/rios.geojson" },
          recorridas: { type: "geojson", data: coleccion([]) },
          viaje: { type: "geojson", data: coleccion([]) },
        },
        layers: [
          { id: "mar", type: "background", paint: { "background-color": COLORS.sea } },
          {
            id: "tierra",
            type: "fill",
            source: "land",
            paint: { "fill-color": ["case", ["get", "colombia"], COLORS.colombia, COLORS.neighbour] },
          },
          // Pigment pools darker at the edge of a wash.
          { id: "tierra-borde", type: "line", source: "land", paint: { "line-color": COLORS.coastEdge, "line-width": 3, "line-blur": 2.5 } },
          {
            id: "rios",
            type: "line",
            source: "rios",
            paint: {
              "line-color": COLORS.river,
              "line-width": ["interpolate", ["linear"], ["zoom"], 5, 1.4, 9, 4],
              "line-blur": 0.6,
              "line-opacity": 0.85,
            },
          },
          // Dry route: a vermilion wash with an ink line through it.
          { id: "recorridas-lavado", type: "line", source: "recorridas", paint: { "line-color": COLORS.wash, "line-width": 9, "line-blur": 4, "line-opacity": 0.3 } },
          { id: "recorridas", type: "line", source: "recorridas", paint: { "line-color": COLORS.ink, "line-width": 1.3 } },
          // Wet route: saturated, with a glossy highlight that fades as it dries.
          { id: "viaje", type: "line", source: "viaje", paint: { "line-color": COLORS.wash, "line-width": 5, "line-blur": 1, "line-opacity": 0.9 } },
          { id: "viaje-brillo", type: "line", source: "viaje", paint: { "line-color": "#ffffff", "line-width": 1.2, "line-opacity": 0.75, "line-offset": -1 } },
        ],
      },
    });
    instance.addControl(new NavigationControl({ showCompass: false }), "top-left");
    map.current = instance;
    niebla.current = new Niebla(instance);
    void Promise.all([fetch("/geo/land.geojson"), fetch("/geo/rios.geojson")])
      .then(([tierra, rios]) => Promise.all([tierra.json(), rios.json()]))
      .then(([tierra, rios]: [FeatureCollection, FeatureCollection]) => niebla.current?.setGeografia(tierra, rios))
      .catch(() => {
        // Without the sketch geometry the fog is plain paper; the game still works.
      });

    const tokenElement = document.createElement("div");
    tokenElement.setAttribute("aria-hidden", "true");
    tokenElement.innerHTML = CHAMPAN_SVG;
    token.current = new Marker({ element: tokenElement, anchor: "bottom" });

    for (const lugar of capitulo.lugares) {
      const element = document.createElement("button");
      element.type = "button";
      element.className = "lugar";
      element.innerHTML = '<span class="lugar__punto"></span><span class="lugar__nombre"></span>';
      element.addEventListener("click", () => callbacks.current.onViajar(lugar.id));
      new Marker({ element, anchor: "center" }).setLngLat([lugar.lon, lugar.lat]).addTo(instance);
      marcadores.current.set(lugar.id, element);
    }

    instance.on("load", () => {
      // Two or three translucent layers per wash: base colour, blotchy value variation, granulation.
      instance.addImage("lavado-mar", variacion("#93adbf", ["rgba(31,59,92,0.35)", "rgba(200,215,222,0.45)", "rgba(31,59,92,0.18)"], 11));
      instance.addImage("lavado-tierra", variacion("rgba(0,0,0,0)", ["rgba(78,112,68,0.38)", "rgba(168,123,51,0.32)", "rgba(235,232,200,0.35)", "rgba(60,90,50,0.3)"], 29));
      instance.addImage("grano", grano());
      instance.setPaintProperty("mar", "background-pattern", "lavado-mar");
      instance.addLayer({ id: "tierra-variacion", type: "fill", source: "land", paint: { "fill-pattern": "lavado-tierra", "fill-opacity": 0.85 } }, "tierra-borde");
      instance.addLayer({ id: "tierra-grano", type: "fill", source: "land", paint: { "fill-pattern": "grano", "fill-opacity": 0.6 } }, "tierra-borde");
      setListo(true);
    });
    // Names near the right edge of the plate are lettered on the left of their mark.
    const voltear = () => {
      const ancho = instance.getContainer().clientWidth;
      for (const lugar of capitulo.lugares) {
        const el = marcadores.current.get(lugar.id);
        if (el) el.classList.toggle("lugar--izq", instance.project([lugar.lon, lugar.lat]).x > ancho - LABEL_FLIP_PX);
      }
    };
    instance.on("moveend", voltear);
    instance.on("load", voltear);

    return () => {
      niebla.current?.destruir();
      marcadores.current.clear();
      huecos.current.clear();
      setListo(false);
      instance.remove();
    };
  }, [capitulo]);

  // Places, available routes, travelled routes and fog follow the game state.
  useEffect(() => {
    const instance = map.current;
    if (!instance || !listo) return;

    const conocidos = lugaresConocidos(capitulo, estado);
    const alcanzables = estado.fase === "explorando" ? new Set(vecinos(capitulo, estado.posicion)) : new Set<string>();

    for (const lugar of capitulo.lugares) {
      const el = marcadores.current.get(lugar.id);
      if (!el) continue;
      const visitado = estado.visitados.includes(lugar.id);
      const conocido = conocidos.has(lugar.id);
      const alcanzable = alcanzables.has(lugar.id);
      const ruta = alcanzable ? rutaEntre(capitulo, estado.posicion, lugar.id) : undefined;
      el.hidden = !conocido;
      el.disabled = !alcanzable;
      el.classList.toggle("lugar--visitado", visitado);
      el.classList.toggle("lugar--alcanzable", alcanzable);
      el.classList.toggle("lugar--actual", lugar.id === estado.posicion && estado.fase !== "viajando");
      const nombre = el.querySelector(".lugar__nombre");
      if (nombre) nombre.textContent = visitado ? lugar.nombre : alcanzable ? `¿? · ${ruta?.jornadas ?? ""} jornadas` : "¿?";
      el.setAttribute(
        "aria-label",
        visitado
          ? `${lugar.nombre}${alcanzable ? `, viajar: ${ruta?.jornadas} jornadas, ${ruta?.via}` : ""}`
          : alcanzable
            ? `Lugar desconocido, viajar: ${ruta?.jornadas} jornadas, ${ruta?.via}`
            : "Lugar desconocido",
      );
    }

    niebla.current?.setRutas(
      [...alcanzables].flatMap((id) => {
        const r = rutaEntre(capitulo, estado.posicion, id);
        return r ? [r.puntos] : [];
      }),
      capitulo.lugares
        .filter((l) => alcanzables.has(l.id) && !estado.visitados.includes(l.id))
        .map((l) => ({ id: l.id, lon: l.lon, lat: l.lat })),
    );

    // Back on the map after a scene: frame where you are and every place you can go next.
    if (faseAnterior.current === "escena" && estado.fase === "explorando") {
      const actual = capitulo.lugares.find((l) => l.id === estado.posicion);
      const puntos = [...alcanzables].flatMap((id) => rutaEntre(capitulo, estado.posicion, id)?.puntos ?? []);
      if (actual) puntos.push([actual.lon, actual.lat]);
      if (puntos.length > 1) {
        const lons = puntos.map((p) => p[0]);
        const lats = puntos.map((p) => p[1]);
        instance.fitBounds(
          [[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]],
          { padding: SETTLE_PADDING, maxZoom: 7.2, duration: reducedMotion() ? 0 : 900 },
        );
      }
    }
    faseAnterior.current = estado.fase;
    // Travelled routes, except the one being animated right now (drawn wet by the travel effect).
    const enCurso = estado.destino ? rutaEntre(capitulo, estado.posicion, estado.destino) : undefined;
    const recorridas = capitulo.rutas
      .filter((r) => r !== enCurso && estado.rutasRecorridas.includes(claveRuta(r.desde, r.hasta)))
      .map((r) => linea(r.puntos));
    (instance.getSource("recorridas") as GeoJSONSource | undefined)?.setData(coleccion(recorridas));

    // Fog: visited places and travelled routes stay revealed (restored without animation on reload).
    for (const id of estado.visitados) {
      const lugar = capitulo.lugares.find((l) => l.id === id);
      if (lugar) revelar(`lugar-${id}`, [lugar.lon, lugar.lat], PLACE_REVEAL_KM, estado.fase === "escena");
    }
    for (const r of capitulo.rutas) {
      if (!estado.rutasRecorridas.includes(claveRuta(r.desde, r.hasta)) || estado.destino) continue;
      muestras(r.puntos).forEach((p, i) => revelar(`ruta-${claveRuta(r.desde, r.hasta)}-${i}`, p, TRAIL_REVEAL_KM, false));
    }
    if (estado.fase === "intro") {
      const inicio = capitulo.lugares.find((l) => l.id === capitulo.inicio);
      if (inicio) revelar("inicio-previo", [inicio.lon, inicio.lat], PLACE_REVEAL_KM * 0.6, false);
    }

    const actual = capitulo.lugares.find((l) => l.id === estado.posicion);
    if (actual && token.current && estado.fase !== "viajando") {
      token.current.setLngLat([actual.lon, actual.lat]).addTo(instance);
    }
  }, [capitulo, estado, listo]);

  // Travel animation: token along the route, trail drawn and fog lifted as it moves.
  useEffect(() => {
    const instance = map.current;
    if (estado.fase !== "viajando" || !estado.destino || !instance) return;
    const ruta = rutaEntre(capitulo, estado.posicion, estado.destino);
    if (!ruta) return;
    const puntos = puntosDeViaje(ruta, estado.posicion);
    const pasos = muestras(puntos);
    const duracion = reducedMotion() ? 1 : ruta.jornadas * MS_PER_JORNADA;
    const lons = puntos.map((p) => p[0]);
    const lats = puntos.map((p) => p[1]);
    instance.fitBounds(
      [
        [Math.min(...lons), Math.min(...lats)],
        [Math.max(...lons), Math.max(...lats)],
      ],
      { padding: ROUTE_PADDING, maxZoom: 7.5, duration: reducedMotion() ? 0 : 700 },
    );

    let frame = 0;
    let revelados = 0;
    const inicio = performance.now() + 500;
    const viaje = instance.getSource("viaje") as GeoJSONSource | undefined;
    const clave = claveRuta(ruta.desde, ruta.hasta);
    const viajeActual = ++numeroViaje.current;
    mojar(instance, true);

    const tick = (ahora: number) => {
      const t = Math.max(0, Math.min(1, (ahora - inicio) / duracion));
      const e = easeInOut(t);
      const posicion = puntoEn(puntos, e);
      token.current?.setLngLat([...posicion]);
      const recorrido = pasos.filter((_, i) => i / (pasos.length - 1 || 1) <= e);
      viaje?.setData(coleccion([linea([...recorrido, posicion])]));
      while (revelados < recorrido.length) {
        const p = recorrido[revelados];
        if (p) revelar(`ruta-${clave}-${revelados}`, p, TRAIL_REVEAL_KM);
        revelados++;
        callbacks.current.onPaso?.();
      }
      if (t < 1) frame = requestAnimationFrame(tick);
      else {
        // The wet stroke stays on top of the new dry line and fades: the route dries.
        mojar(instance, false);
        window.setTimeout(() => {
          if (numeroViaje.current === viajeActual) viaje?.setData(coleccion([]));
        }, DRYING_MS);
        callbacks.current.onLlegada();
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // Runs once per trip: keyed on the destination.
  }, [estado.fase, estado.destino]);

  return <div ref={container} className="mapa mapa--capitulo" role="application" aria-label="Mapa de la expedición" />;
}
