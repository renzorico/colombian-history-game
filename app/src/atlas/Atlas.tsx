// The atlas: the map is the protagonist. 3D relief, a globe opening flight, fog of war,
// signals to investigate, dossiers, a conclusion that unlocks the next season.
import { useCallback, useEffect, useRef, useState } from "react";
import type { FeatureCollection, LineString } from "geojson";
import { Map as MapLibreMap, Marker, NavigationControl, type GeoJSONSource } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Bruma, type Claro } from "./bruma";
import Conclusion from "./Conclusion";
import { INVESTIGACION, SITIOS, TEMPORADAS, type Sitio } from "./datos";
import Expediente from "./Expediente";

const CLAVE = "expedicion.atlas.v1";
const DEM = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png";
const EXAGERACION = 1.7;
const RADIO_SITIO_KM = 45;
const VISTA_GENERAL = { center: [-74.1, 4.6] as [number, number], zoom: 5.9, pitch: 52, bearing: -12 };
const VISTA_GLOBO = { center: [-70, 2] as [number, number], zoom: 1.4, pitch: 0, bearing: 0 };
const COLORES = {
  mar: "#12283a",
  tierra: "#4f6340",
  sombra: "#0b100d",
  luz: "#efdcae",
  acento: "#7d6a43",
  rio: "#6fb3d2",
  hoy: "#e8b04b",
} as const;

interface Progreso {
  readonly iniciado: boolean;
  readonly vistos: readonly string[];
  readonly evidencias: readonly string[];
  readonly resuelto: boolean;
}

const NUEVO: Progreso = { iniciado: false, vistos: [], evidencias: [], resuelto: false };

function cargar(): Progreso {
  try {
    const raw = window.localStorage.getItem(CLAVE);
    return raw ? { ...NUEVO, ...(JSON.parse(raw) as Partial<Progreso>) } : NUEVO;
  } catch {
    return NUEVO;
  }
}

const reducido = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function rutaGeo(puntos: readonly (readonly [number, number])[], hasta: number): FeatureCollection<LineString> {
  const n = Math.max(2, Math.round(puntos.length * hasta));
  return {
    type: "FeatureCollection",
    features: [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: puntos.slice(0, n).map((p) => [...p]) } }],
  };
}

export default function Atlas() {
  const contenedor = useRef<HTMLDivElement>(null);
  const mapa = useRef<MapLibreMap | null>(null);
  const bruma = useRef<Bruma | null>(null);
  const senales = useRef(new globalThis.Map<string, HTMLButtonElement>());
  const [progreso, setProgreso] = useState<Progreso>(cargar);
  const [abierto, setAbierto] = useState<Sitio | null>(null);
  const [concluyendo, setConcluyendo] = useState(false);
  const [volando, setVolando] = useState(false);
  const [capas, setCapas] = useState({ relieve: true, rios: true, hoy: false });
  const [listo, setListo] = useState(false);
  const progresoRef = useRef(progreso);
  progresoRef.current = progreso;

  useEffect(() => {
    try {
      window.localStorage.setItem(CLAVE, JSON.stringify(progreso));
    } catch {
      // Storage blocked: progress lasts for this page only.
    }
  }, [progreso]);

  const abrirSitio = useCallback((sitio: Sitio) => {
    const m = mapa.current;
    if (!m || !progresoRef.current.iniciado) return;
    setVolando(true);
    m.flyTo({
      center: [sitio.lon, sitio.lat],
      zoom: sitio.camara.zoom,
      pitch: sitio.camara.pitch,
      bearing: sitio.camara.bearing,
      // Keep the site in the part of the screen the dossier doesn't cover.
      padding: window.innerWidth > 760 ? { top: 0, bottom: 0, left: 0, right: 440 } : { top: 0, bottom: Math.round(window.innerHeight * 0.55), left: 0, right: 0 },
      duration: reducido() ? 0 : 3800,
      curve: 1.5,
      essential: true,
    });
    m.once("moveend", () => {
      setVolando(false);
      setAbierto(sitio);
      setProgreso((p) => ({
        ...p,
        vistos: p.vistos.includes(sitio.id) ? p.vistos : [...p.vistos, sitio.id],
        evidencias: p.evidencias.includes(sitio.evidencia.id) ? p.evidencias : [...p.evidencias, sitio.evidencia.id],
      }));
    });
  }, []);

  // Map, terrain, sky, fog and signals: created once.
  useEffect(() => {
    if (!contenedor.current) return;
    const inicio = progresoRef.current.iniciado ? VISTA_GENERAL : VISTA_GLOBO;
    const m = new MapLibreMap({
      container: contenedor.current,
      ...inicio,
      maxPitch: 75,
      attributionControl: false,
      style: {
        version: 8,
        projection: { type: "globe" },
        sources: {
          dem: { type: "raster-dem", tiles: [DEM], encoding: "terrarium", tileSize: 256, maxzoom: 11 },
          sombras: { type: "raster-dem", tiles: [DEM], encoding: "terrarium", tileSize: 256, maxzoom: 11 },
          tierra: { type: "geojson", data: "/geo/land.geojson" },
          rios: { type: "geojson", data: "/geo/rios.geojson" },
          ruta: { type: "geojson", data: rutaGeo(INVESTIGACION.ruta, 0) },
        },
        layers: [
          { id: "mar", type: "background", paint: { "background-color": COLORES.mar } },
          { id: "tierra", type: "fill", source: "tierra", paint: { "fill-color": COLORES.tierra } },
          {
            id: "relieve",
            type: "hillshade",
            source: "sombras",
            paint: {
              "hillshade-shadow-color": COLORES.sombra,
              "hillshade-highlight-color": COLORES.luz,
              "hillshade-accent-color": COLORES.acento,
              "hillshade-exaggeration": 0.65,
            },
          },
          {
            id: "rios",
            type: "line",
            source: "rios",
            paint: { "line-color": COLORES.rio, "line-width": ["interpolate", ["linear"], ["zoom"], 4, 0.8, 9, 3], "line-opacity": 0.9 },
          },
          {
            id: "hoy",
            type: "line",
            source: "tierra",
            filter: ["get", "colombia"],
            layout: { visibility: "none" },
            paint: { "line-color": COLORES.hoy, "line-width": 1.6, "line-dasharray": [3, 3] },
          },
          { id: "ruta", type: "line", source: "ruta", paint: { "line-color": COLORES.hoy, "line-width": 4, "line-blur": 1, "line-opacity": 0.95 } },
        ],
        sky: {
          "sky-color": "#0d1b2a",
          "horizon-color": "#d8b98a",
          "fog-color": "#16212b",
          "sky-horizon-blend": 0.6,
          "horizon-fog-blend": 0.7,
          "fog-ground-blend": 0.4,
          "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 0, 1, 7, 0.2],
        },
      },
    });
    m.addControl(new NavigationControl({ visualizePitch: true }), "top-right");
    mapa.current = m;
    bruma.current = new Bruma(m);

    for (const sitio of SITIOS) {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "senal";
      el.innerHTML = '<span class="senal__pulso"></span><span class="senal__nombre"></span>';
      el.addEventListener("click", () => abrirSitio(sitio));
      new Marker({ element: el }).setLngLat([sitio.lon, sitio.lat]).addTo(m);
      senales.current.set(sitio.id, el);
    }

    m.on("load", () => {
      m.resize();
      m.setTerrain({ source: "dem", exaggeration: EXAGERACION });
      setListo(true);
    });
    // The container can get its final size after the map is created (fonts, layout): follow it.
    const observador = new ResizeObserver(() => m.resize());
    observador.observe(contenedor.current);

    return () => {
      setListo(false); // a remounted map must wait for its own style before lenses touch it
      observador.disconnect();
      bruma.current?.destruir();
      senales.current.clear();
      m.remove();
    };
  }, [abrirSitio]);

  // Fog clearings and signal labels follow progress.
  useEffect(() => {
    if (!listo) return;
    const claros: Claro[] = SITIOS.filter((s) => progreso.vistos.includes(s.id)).map((s) => ({
      id: s.id,
      lon: s.lon,
      lat: s.lat,
      radioKm: RADIO_SITIO_KM,
      nacio: abierto?.id === s.id ? performance.now() : 0,
    }));
    bruma.current?.setClaros(claros);
    bruma.current?.setActiva(!progreso.resuelto);
    for (const sitio of SITIOS) {
      const el = senales.current.get(sitio.id);
      if (!el) continue;
      const visto = progreso.vistos.includes(sitio.id);
      el.classList.toggle("senal--vista", visto);
      el.hidden = !progreso.iniciado;
      el.setAttribute("aria-label", visto ? `${sitio.nombre}: abrir expediente` : "Señal sin investigar");
      const nombre = el.querySelector(".senal__nombre");
      if (nombre) nombre.textContent = visto ? sitio.nombre : "";
    }
    // abierto only changes the newest clearing's animation start; avoid re-running on it alone.
  }, [listo, progreso]);

  // Lenses.
  useEffect(() => {
    const m = mapa.current;
    if (!m || !listo || !m.isStyleLoaded()) return;
    m.setTerrain(capas.relieve ? { source: "dem", exaggeration: EXAGERACION } : null);
    m.setLayoutProperty("relieve", "visibility", capas.relieve ? "visible" : "none");
    m.setLayoutProperty("rios", "visibility", capas.rios ? "visible" : "none");
    m.setLayoutProperty("hoy", "visibility", capas.hoy ? "visible" : "none");
  }, [capas, listo]);

  function comenzar() {
    setProgreso((p) => ({ ...p, iniciado: true }));
    mapa.current?.flyTo({ ...VISTA_GENERAL, duration: reducido() ? 0 : 7500, curve: 1.7, essential: true });
  }

  function volverAlMapa() {
    setAbierto(null);
    mapa.current?.flyTo({ ...VISTA_GENERAL, padding: { top: 0, bottom: 0, left: 0, right: 0 }, duration: reducido() ? 0 : 2600, essential: true });
  }

  function resolver() {
    setConcluyendo(false);
    setProgreso((p) => ({ ...p, resuelto: true }));
    const m = mapa.current;
    if (!m) return;
    m.flyTo({ center: [-76.2, 6.6], zoom: 5.2, pitch: 38, bearing: 8, duration: reducido() ? 0 : 3000, essential: true });
    // Draw the arrival route from the isthmus, segment by segment.
    const fuente = m.getSource("ruta") as GeoJSONSource | undefined;
    let paso = 0;
    const pasos = 60;
    const timer = window.setInterval(() => {
      paso++;
      fuente?.setData(rutaGeo(INVESTIGACION.ruta, paso / pasos));
      if (paso >= pasos) window.clearInterval(timer);
    }, reducido() ? 0 : 50);
  }

  const evidencias = SITIOS.filter((s) => progreso.evidencias.includes(s.evidencia.id)).map((s) => s.evidencia);
  const puedeConcluir = evidencias.length >= INVESTIGACION.minimoEvidencias && !progreso.resuelto;

  return (
    <div className="atlas">
      <div ref={contenedor} className="atlas__mapa" role="application" aria-label="Mapa en relieve del territorio" />

      {!progreso.iniciado && (
        <section className="portada-atlas" aria-labelledby="portada-titulo">
          <p className="portada-atlas__marca">Expedición</p>
          <h1 id="portada-titulo">{INVESTIGACION.pregunta}</h1>
          {INVESTIGACION.intro.map((l) => (
            <p key={l} className="portada-atlas__linea">
              {l}
            </p>
          ))}
          <button type="button" className="accion accion--principal" onClick={comenzar} disabled={!listo}>
            {listo ? "Comenzar la investigación" : "Cargando el relieve…"}
          </button>
          <p className="portada-atlas__nota">Prototipo: contenidos aún sin verificar.</p>
        </section>
      )}

      {progreso.iniciado && (
        <>
          <aside className="caso" aria-label="Investigación en curso">
            <p className="caso__temporada">Temporada 1 · Tierra sin nombre</p>
            <h2 className="caso__pregunta">{INVESTIGACION.pregunta}</h2>
            <ul className="caso__evidencias">
              {SITIOS.map((s) => {
                const tiene = progreso.evidencias.includes(s.evidencia.id);
                return (
                  <li key={s.id} className={tiene ? "evidencia-chip evidencia-chip--tiene" : "evidencia-chip"}>
                    {tiene ? s.evidencia.titulo : "Evidencia sin encontrar"}
                  </li>
                );
              })}
            </ul>
            {progreso.resuelto ? (
              <p className="caso__resuelto">{INVESTIGACION.conclusion}</p>
            ) : (
              <button type="button" className="accion accion--principal" disabled={!puedeConcluir} onClick={() => setConcluyendo(true)}>
                {puedeConcluir ? "Presentar conclusión" : `Reúne ${INVESTIGACION.minimoEvidencias} evidencias (${evidencias.length})`}
              </button>
            )}
          </aside>

          <div className="lentes" role="group" aria-label="Lentes del mapa">
            {(
              [
                ["relieve", "Relieve 3D"],
                ["rios", "Ríos"],
                ["hoy", "Fronteras de hoy"],
              ] as const
            ).map(([id, nombre]) => (
              <button key={id} type="button" className="lente" aria-pressed={capas[id]} onClick={() => setCapas((c) => ({ ...c, [id]: !c[id] }))}>
                {nombre}
              </button>
            ))}
          </div>

          <nav className="tiempo" aria-label="Temporadas">
            {TEMPORADAS.map((t) => {
              const abierta = t.id === 1 || (t.id === 2 && progreso.resuelto);
              return (
                <button
                  key={t.id}
                  type="button"
                  className={`tiempo__t${t.id === 1 ? " tiempo__t--activa" : ""}${t.id === 2 && progreso.resuelto ? " tiempo__t--nueva" : ""}`}
                  aria-current={t.id === 1 ? "step" : undefined}
                  disabled={!abierta}
                  title={abierta ? t.rango : "Resuelve la investigación para avanzar"}
                >
                  <span className="tiempo__nombre">{t.nombre}</span>
                  <span className="tiempo__rango">{abierta ? t.rango : "bloqueada"}</span>
                </button>
              );
            })}
          </nav>

          {!abierto && !volando && !progreso.resuelto && (
            <p className="indicio" role="status">
              {progreso.vistos.length === 0
                ? "Las señales doradas marcan lugares con pistas. Toca una."
                : progreso.vistos.length < SITIOS.length
                  ? `Quedan ${SITIOS.length - progreso.vistos.length} señales por investigar.`
                  : "Ya investigaste todas las señales. Presenta tu conclusión."}
            </p>
          )}
          <p className="credito">Relieve: Terrain Tiles (Mapzen, AWS Open Data; SRTM) · Natural Earth</p>
        </>
      )}

      {abierto && <Expediente sitio={abierto} onCerrar={volverAlMapa} />}
      {concluyendo && <Conclusion evidencias={progreso.evidencias} onResuelto={resolver} onCerrar={() => setConcluyendo(false)} />}
    </div>
  );
}
