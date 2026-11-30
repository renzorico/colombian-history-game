// The map moment: the land with no names and no borders; today's Colombia appears as a ghost
// outline and fades: "Aquí todavía no existe Colombia".
// Uses today's coastline (Natural Earth). Deep-time coastlines differed; to add with sources.
import { useEffect, useState } from "react";
import type { FeatureCollection, Geometry, Position } from "geojson";

const ANCHO = 600;
const LIMITES = { oeste: -82, este: -64, sur: -6, norte: 14 };
const ESCALA = ANCHO / (LIMITES.este - LIMITES.oeste);
const ALTO = Math.round((LIMITES.norte - LIMITES.sur) * ESCALA * 1.0);
const AQUI: Position = [-74.0, 4.85]; // Sabana de Bogotá
const TINTA = "#1b1418";

const proyectar = ([lon = 0, lat = 0]: Position) =>
  `${((lon - LIMITES.oeste) * ESCALA).toFixed(1)},${((LIMITES.norte - lat) * ESCALA).toFixed(1)}`;

function caminos(geometria: Geometry): string {
  const anillos: Position[][] =
    geometria.type === "Polygon" ? geometria.coordinates : geometria.type === "MultiPolygon" ? geometria.coordinates.flat() : [];
  return anillos
    .filter((a) => a.length > 8)
    .map((a) => `M${a.filter((_, i) => i % 2 === 0).map(proyectar).join("L")}Z`)
    .join(" ");
}

function lineas(geometria: Geometry): string {
  const partes: Position[][] =
    geometria.type === "LineString" ? [geometria.coordinates] : geometria.type === "MultiLineString" ? geometria.coordinates : [];
  return partes.map((p) => `M${p.map(proyectar).join("L")}`).join(" ");
}

export default function MapaMomento({ onSeguir }: { readonly onSeguir: () => void }) {
  const [tierra, setTierra] = useState<{ todas: string[]; colombia: string; rios: string } | null>(null);
  const [fase, setFase] = useState<"tierra" | "fantasma" | "texto">("tierra");

  useEffect(() => {
    void Promise.all([fetch("/geo/land.geojson"), fetch("/geo/rios.geojson")])
      .then(([t, r]) => Promise.all([t.json(), r.json()]))
      .then(([t, r]: [FeatureCollection, FeatureCollection]) => {
        const todas = t.features.flatMap((f) => (f.geometry ? [caminos(f.geometry)] : []));
        const col = t.features.find((f) => f.properties?.["colombia"]);
        const rios = r.features.flatMap((f) => (f.geometry ? [lineas(f.geometry)] : [])).join(" ");
        setTierra({ todas, colombia: col?.geometry ? caminos(col.geometry) : "", rios });
      })
      .catch(() => setTierra({ todas: [], colombia: "", rios: "" }));
    const t1 = window.setTimeout(() => setFase("fantasma"), 1800);
    const t2 = window.setTimeout(() => setFase("texto"), 4200);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  const [ax, ay] = proyectar(AQUI).split(",").map(Number);

  return (
    <div className="mapa-momento">
      <svg viewBox={`-20 -20 ${ANCHO + 40} ${ALTO + 40}`} role="img" aria-label="Mapa de la tierra sin nombres ni fronteras; tu posición en la sabana">
        <rect x="-20" y="-20" width={ANCHO + 40} height={ALTO + 40} fill="#7fc7d9" stroke={TINTA} strokeWidth="4" />
        {/* Ink outline first, then fill drawn over it: shared borders vanish, only coasts remain. */}
        {tierra?.todas.map((d, i) => <path key={`b${i}`} d={d} fill="none" stroke={TINTA} strokeWidth="6" strokeLinejoin="round" />)}
        {tierra?.todas.map((d, i) => <path key={`f${i}`} d={d} fill="#c9a865" stroke="#c9a865" strokeWidth="3" strokeLinejoin="round" />)}
        <path d={tierra?.rios ?? ""} fill="none" stroke="#2f7f95" strokeWidth="2" />
        {fase !== "tierra" && tierra?.colombia && (
          <path className="mapa-momento__fantasma" d={tierra.colombia} fill="none" stroke="#e0442e" strokeWidth="3" />
        )}
        <g className="mapa-momento__tu">
          <circle cx={ax} cy={ay} r="10" fill="#e0442e" stroke={TINTA} strokeWidth="3" />
        </g>
        <text x={(ax ?? 0) + 16} y={(ay ?? 0) + 5} fontFamily="Bangers" fontSize="20" fill="#fff" stroke={TINTA} strokeWidth="3" paintOrder="stroke">
          ESTÁS AQUÍ
        </text>
      </svg>
      <div className="globos">
        <p className="cartela">{fase === "tierra" ? "Hace más de doce mil años. Ni un nombre en el mapa." : "Aquí todavía no existe Colombia. Ni siquiera existe ese nombre."}</p>
        <span />
        {fase === "texto" && (
          <div className="globo-zona">
            <button type="button" className="boton" onClick={onSeguir} autoFocus>
              Seguir
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
