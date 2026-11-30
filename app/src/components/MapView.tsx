// Map of Colombia drawn from our own Natural Earth layers: no tile server, no API key.
import { useEffect, useRef } from "react";
import { Map as MapLibreMap, Marker, NavigationControl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Hallazgo } from "../data/hallazgos";

const COLORS = {
  sea: "#d9d2c1",
  land: "#e7dfcd",
  colombia: "#f3ebdc",
  border: "#6b5a44",
  department: "#b8a88c",
  river: "#5f8796",
} as const;
const INITIAL_CENTER: [number, number] = [-73.8, 4.3];
const INITIAL_ZOOM = 4.6;
const BOUNDS: [[number, number], [number, number]] = [[-86, -8], [-62, 16]];
// Mainland Colombia; the first view fits it on any screen size.
const COLOMBIA_BOUNDS: [[number, number], [number, number]] = [[-79.2, -4.3], [-66.8, 12.5]];
const FIT_PADDING = 16;

interface Props {
  readonly hallazgos: readonly Hallazgo[];
  readonly eraActiva: number;
  readonly coleccion: readonly string[];
  readonly seleccionado: string | null;
  readonly onSelect: (id: string) => void;
}

function markerClass(h: Hallazgo, props: Props): string {
  const classes = ["marcador"];
  if (h.era !== props.eraActiva) classes.push("marcador--otra-era");
  if (props.coleccion.includes(h.id)) classes.push("marcador--coleccionado");
  if (props.seleccionado === h.id) classes.push("marcador--activo");
  return classes.join(" ");
}

export default function MapView(props: Props) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<MapLibreMap | null>(null);
  const markers = useRef(new globalThis.Map<string, { marker: Marker; element: HTMLButtonElement }>());
  const onSelect = useRef(props.onSelect);
  onSelect.current = props.onSelect;

  useEffect(() => {
    if (!container.current) return;
    const instance = new MapLibreMap({
      container: container.current,
      center: INITIAL_CENTER,
      zoom: INITIAL_ZOOM,
      maxBounds: BOUNDS,
      attributionControl: { compact: true, customAttribution: "Natural Earth (dominio público)" },
      style: {
        version: 8,
        sources: {
          land: { type: "geojson", data: "/geo/land.geojson" },
          departamentos: { type: "geojson", data: "/geo/departamentos.geojson" },
          rios: { type: "geojson", data: "/geo/rios.geojson" },
        },
        layers: [
          { id: "mar", type: "background", paint: { "background-color": COLORS.sea } },
          {
            id: "tierra",
            type: "fill",
            source: "land",
            paint: { "fill-color": ["case", ["get", "colombia"], COLORS.colombia, COLORS.land] },
          },
          {
            id: "departamentos",
            type: "line",
            source: "departamentos",
            paint: { "line-color": COLORS.department, "line-width": 0.6, "line-dasharray": [2, 2] },
          },
          {
            id: "rios",
            type: "line",
            source: "rios",
            paint: { "line-color": COLORS.river, "line-width": ["interpolate", ["linear"], ["zoom"], 4, 0.8, 8, 2] },
          },
          {
            id: "frontera",
            type: "line",
            source: "land",
            filter: ["get", "colombia"],
            paint: { "line-color": COLORS.border, "line-width": 1.4 },
          },
        ],
      },
    });
    instance.addControl(new NavigationControl({ showCompass: false }), "top-left");
    instance.fitBounds(COLOMBIA_BOUNDS, { padding: FIT_PADDING, duration: 0 });
    map.current = instance;

    for (const h of props.hallazgos) {
      const element = document.createElement("button");
      element.type = "button";
      // MapLibre positions the button with `transform`; visual effects go on the inner dot only.
      element.appendChild(Object.assign(document.createElement("span"), { className: "marcador__punto" }));
      element.setAttribute("aria-label", `${h.titulo}, ${h.fecha}`);
      element.title = h.titulo;
      element.addEventListener("click", () => onSelect.current(h.id));
      const marker = new Marker({ element }).setLngLat([h.lon, h.lat]).addTo(instance);
      markers.current.set(h.id, { marker, element });
    }

    return () => {
      markers.current.clear();
      instance.remove();
    };
    // Markers are created once; their look is updated by the effect below.
  }, [props.hallazgos]);

  useEffect(() => {
    for (const h of props.hallazgos) {
      const entry = markers.current.get(h.id);
      if (!entry) continue;
      entry.element.className = markerClass(h, props);
      entry.element.tabIndex = h.era === props.eraActiva ? 0 : -1;
    }
  });

  useEffect(() => {
    const target = props.hallazgos.find((h) => h.id === props.seleccionado);
    if (target && map.current) {
      map.current.easeTo({ center: [target.lon, target.lat], zoom: Math.max(map.current.getZoom(), 5.5), duration: 600 });
    }
  }, [props.seleccionado, props.hallazgos]);

  return <div ref={container} className="mapa" role="application" aria-label="Mapa de Colombia con hallazgos" />;
}
