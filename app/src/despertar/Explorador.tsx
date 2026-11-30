// Point-and-walk exploration: tap the floor to walk, tap people to talk, objects to examine.
// The camera follows the player (the scene layers ease after it, which gives the follow its weight).
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { sonar } from "../game/sound";
import { Escena, type Posicion } from "./escenas";
import { foco, type Exploracion, type NodoDialogo, type PuntoInteres } from "./historia";
import ObjetoVista from "./ObjetoVista";
import type { Jugador, Ropa } from "./personaje";

const VELOCIDAD = 330; // scene units per second
const LLEGADA = 6;
const ALCANCE = 160; // how close you stop to a person or object
const CAMARA_Y = 640;
// Portrait phones see a narrow slice of the wide scene: pull the camera back while exploring.
const zoomExplorar = () => (window.innerWidth < window.innerHeight ? 0.62 : 1.05);
const BORDE_PX = 40;

interface Props {
  readonly paso: Exploracion;
  readonly jugador: Jugador;
  readonly ropa: Ropa;
  readonly onPista: (id: string) => void;
  readonly onSalir: () => void;
}

type Abierto = { tipo: "dialogo"; punto: PuntoInteres; nodo: string } | { tipo: "objeto"; punto: PuntoInteres } | null;

export default function Explorador({ paso, jugador, ropa, onPista, onSalir }: Props) {
  const [pos, setPos] = useState<Posicion>({ ...paso.inicio, espejo: false, andando: false });
  const [visitados, setVisitados] = useState<ReadonlySet<string>>(new Set());
  const [abierto, setAbierto] = useState<Abierto>(null);
  const destino = useRef<{ x: number; y: number; alLlegar?: () => void } | null>(null);
  const posRef = useRef(pos);
  posRef.current = pos;
  const raiz = useRef<HTMLDivElement>(null);
  const salidaAbierta = paso.requiere.every((id) => visitados.has(id));
  const [zoom, setZoom] = useState(zoomExplorar);
  useEffect(() => {
    const ajustar = () => setZoom(zoomExplorar());
    window.addEventListener("resize", ajustar);
    return () => window.removeEventListener("resize", ajustar);
  }, []);
  // Off-screen people and objects get an arrow at the screen edge pointing to them.
  type Flecha = { id: string; lado: "izq" | "der"; nombre: string };
  const [flechas, setFlechas] = useState<Flecha[]>([]);
  useEffect(() => {
    const frente = raiz.current?.querySelector<SVGGElement>(".capa[data-frente]");
    const svg = frente?.ownerSVGElement;
    const matriz = frente?.getScreenCTM();
    if (!svg || !matriz) return;
    const ancho = window.innerWidth;
    const pendientes = paso.puntos.filter((p) => !visitados.has(p.id));
    const objetivos = salidaAbierta ? [...pendientes, { id: "salida", nombre: paso.salida.texto, x: paso.salida.x, y: paso.salida.y }] : pendientes;
    setFlechas(
      objetivos.flatMap((p): Flecha[] => {
        const punto = svg.createSVGPoint();
        punto.x = p.x;
        punto.y = p.y;
        const x = punto.matrixTransform(matriz).x;
        if (x < BORDE_PX) return [{ id: p.id, lado: "izq", nombre: p.nombre }];
        if (x > ancho - BORDE_PX) return [{ id: p.id, lado: "der", nombre: p.nombre }];
        return [];
      }),
    );
  }, [pos.x, pos.andando, zoom, visitados, salidaAbierta, paso]);

  // Walking loop: move toward the destination at constant speed, then run the arrival action.
  useEffect(() => {
    let frame = 0;
    let antes = performance.now();
    const tick = (ahora: number) => {
      const dt = Math.min(0.05, (ahora - antes) / 1000);
      antes = ahora;
      const d = destino.current;
      if (d) {
        const p = posRef.current;
        const dx = d.x - p.x;
        const dy = d.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist < LLEGADA) {
          destino.current = null;
          setPos({ ...p, andando: false });
          d.alLlegar?.();
        } else {
          const paso = Math.min(dist, VELOCIDAD * dt);
          setPos({ x: p.x + (dx / dist) * paso, y: p.y + (dy / dist) * paso, espejo: dx < -1 ? true : dx > 1 ? false : p.espejo, andando: true });
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const caminarA = useCallback(
    (x: number, y: number, alLlegar?: () => void) => {
      const { xMin, xMax, yMin, yMax } = paso.suelo;
      destino.current = { x: Math.max(xMin, Math.min(xMax, x)), y: Math.max(yMin, Math.min(yMax, y)), ...(alLlegar ? { alLlegar } : {}) };
    },
    [paso.suelo],
  );

  /** Screen point to scene point, through the foreground layer's own transform (camera + parallax). */
  function aEscena(evento: ReactPointerEvent): { x: number; y: number } | null {
    const frente = raiz.current?.querySelector<SVGGElement>(".capa[data-frente]");
    const svg = frente?.ownerSVGElement;
    const matriz = frente?.getScreenCTM();
    if (!svg || !matriz) return null;
    const punto = svg.createSVGPoint();
    punto.x = evento.clientX;
    punto.y = evento.clientY;
    const p = punto.matrixTransform(matriz.inverse());
    return { x: p.x, y: p.y };
  }

  function tocarSuelo(evento: ReactPointerEvent) {
    if (abierto) return;
    const p = aEscena(evento);
    if (p) caminarA(p.x, p.y);
  }

  function visitar(punto: PuntoInteres) {
    const lado = posRef.current.x < punto.x ? -ALCANCE : ALCANCE;
    caminarA(punto.x + lado, Math.max(punto.y, paso.suelo.yMin), () => {
      setPos((p) => ({ ...p, espejo: lado > 0 }));
      setVisitados((v) => new Set(v).add(punto.id));
      sonar("pista", 0.05);
      if (punto.dialogo) setAbierto({ tipo: "dialogo", punto, nodo: punto.dialogo.inicio });
      else if (punto.objeto) setAbierto({ tipo: "objeto", punto });
    });
  }

  const nodo: NodoDialogo | undefined = abierto?.tipo === "dialogo" ? abierto.punto.dialogo?.nodos[abierto.nodo] : undefined;
  useEffect(() => {
    if (nodo?.pista) onPista(nodo.pista);
  }, [nodo, onPista]);

  const hotspots = (
    <g>
      {paso.puntos.map((p) => (
        <g
          key={p.id}
          className={`punto${visitados.has(p.id) ? " punto--visto" : ""}`}
          role="button"
          tabIndex={0}
          aria-label={`${p.tipo === "persona" ? "Hablar con" : "Examinar"}: ${p.nombre}`}
          onPointerDown={(e) => {
            e.stopPropagation();
            visitar(p);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") visitar(p);
          }}
        >
          <circle cx={p.x} cy={p.y - (p.tipo === "persona" ? 260 : 60)} r="34" className="punto__aro" />
          <text x={p.x} y={p.y - (p.tipo === "persona" ? 248 : 48)} textAnchor="middle" className="punto__signo">
            {p.tipo === "persona" ? "…" : "?"}
          </text>
          <circle cx={p.x} cy={p.y - 40} r="80" fill="transparent" />
        </g>
      ))}
      {salidaAbierta && (
        <g
          className="punto punto--salida"
          role="button"
          tabIndex={0}
          aria-label={paso.salida.texto}
          onPointerDown={(e) => {
            e.stopPropagation();
            caminarA(paso.salida.x, paso.salida.y, onSalir);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") onSalir();
          }}
        >
          <path d={`M${paso.salida.x - 50} ${paso.salida.y - 150} h70 l30 30 l-30 30 h-70 z`} className="punto__flecha" />
          <circle cx={paso.salida.x} cy={paso.salida.y - 60} r="90" fill="transparent" />
        </g>
      )}
    </g>
  );

  return (
    <div className="explorar" ref={raiz} onPointerDown={tocarSuelo}>
      <Escena
        id={paso.escena}
        camara={foco(pos.x, CAMARA_Y, zoom)}
        variante={paso.variante}
        jugador={jugador}
        ropa={ropa}
        gesto="normal"
        pos={pos}
        extra={hotspots}
      />
      <div className="globos">
        <p className="cartela">
          {salidaAbierta ? `Ya puedes seguir: ${paso.salida.texto.toLowerCase()} →` : paso.objetivo}{" "}
          <span className="cartela__cuenta">
            {paso.requiere.filter((id) => visitados.has(id)).length}/{paso.requiere.length}
          </span>
        </p>
        <span />
        {nodo && abierto?.tipo === "dialogo" && (
          <div className="globo-zona" onPointerDown={(e) => e.stopPropagation()}>
            <p className={`globo${nodo.forma === "pensamiento" ? " globo--pensamiento" : ""}${nodo.forma === "simbolos" ? " globo--simbolos" : ""}`} key={abierto.nodo}>
              <span className="globo__quien">{nodo.quien}</span>
              {nodo.texto}
            </p>
            <div className="elecciones">
              {(nodo.opciones ?? [{ texto: "Despedirte", ir: "" }]).map((o, i) => (
                <button
                  key={o.texto}
                  type="button"
                  className="boton eleccion"
                  onClick={() => setAbierto(o.ir ? { ...abierto, nodo: o.ir } : null)}
                >
                  <span className="eleccion__letra">{String.fromCharCode(65 + i)}</span>
                  {o.texto}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      {!abierto &&
        flechas.map((f, i) => {
          const punto = paso.puntos.find((p) => p.id === f.id);
          return (
            <button
              key={f.id}
              type="button"
              className={`flecha-borde flecha-borde--${f.lado}`}
              style={{ top: `${40 + flechas.slice(0, i).filter((o) => o.lado === f.lado).length * 7}%` }}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => (punto ? visitar(punto) : caminarA(paso.salida.x, paso.salida.y, onSalir))}
            >
              {f.lado === "izq" ? "◀ " : ""}
              {f.nombre}
              {f.lado === "der" ? " ▶" : ""}
            </button>
          );
        })}
      {abierto?.tipo === "objeto" && abierto.punto.objeto && (
        <ObjetoVista objeto={abierto.punto.objeto} onCerrar={() => setAbierto(null)} />
      )}
    </div>
  );
}
