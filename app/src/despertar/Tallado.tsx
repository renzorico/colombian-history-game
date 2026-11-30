// Puzzle: knap your own stone tool. Pick the hammer, strike near the edge so flakes come off,
// then retouch the edge with a softer tool. Mistakes explain; they never punish.
// PROTOTYPE: general knapping principles, to check with a lithics specialist before release.
import { useState, type MouseEvent as ReactMouseEvent } from "react";
import { golpe } from "./audio";

type Fase = "percutor" | "lascas" | "herramienta-fina" | "retoque" | "listo";
type Herramienta = "piedra" | "madera" | "asta";

const CENTRO = { x: 200, y: 165 };
const RADIO = 118;
const BORDE_INTERIOR = 82;
const LASCAS_NECESARIAS = 4;
const RETOQUES_NECESARIOS = 4;
const TINTA = "#1b1418";
const FONDO = "#f1dfb8";
// Edge segments (degrees) where a flake can come off.
const LASCAS: readonly (readonly [number, number])[] = [
  [200, 250],
  [290, 340],
  [15, 65],
  [105, 155],
];

const HERRAMIENTAS: readonly { id: Herramienta; nombre: string }[] = [
  { id: "piedra", nombre: "Piedra redonda y dura" },
  { id: "madera", nombre: "Rama de madera" },
  { id: "asta", nombre: "Asta de venado" },
];

const RESPUESTA: Record<"percutor" | "herramienta-fina", Record<Herramienta, string>> = {
  percutor: {
    piedra: "Eso es: un percutor duro arranca lascas grandes del núcleo.",
    madera: "La madera se astilla antes que la piedra. Necesitas algo más duro.",
    asta: "El asta es demasiado blanda para arrancar lascas grandes. Guárdala: servirá después.",
  },
  "herramienta-fina": {
    piedra: "Demasiado brusca: con la piedra romperías el filo que acabas de sacar.",
    madera: "Muy blanda: apenas marca la piedra.",
    asta: "Eso es: el asta permite quitar lascas diminutas y afinar el borde.",
  },
};

function arco(desde: number, hasta: number, r1: number, r2: number): string {
  const rad = (g: number) => (g * Math.PI) / 180;
  const p = (g: number, r: number) => `${CENTRO.x + Math.cos(rad(g)) * r},${CENTRO.y + Math.sin(rad(g)) * r}`;
  return `M${p(desde, r1)} A${r1} ${r1} 0 0 1 ${p(hasta, r1)} L${p(hasta, r2)} Q${p((desde + hasta) / 2, r2 - 14)} ${p(desde, r2)} Z`;
}

function IconoHerramienta({ id }: { readonly id: Herramienta }) {
  if (id === "piedra") return <ellipse cx="30" cy="30" rx="22" ry="17" fill="#8d8a80" stroke={TINTA} strokeWidth="4" />;
  if (id === "madera") return <path d="M8 46 L52 14" stroke="#8c5a2b" strokeWidth="10" strokeLinecap="round" />;
  return <path d="M10 50 Q26 30 30 8 M24 28 L40 18 M28 18 L44 6" fill="none" stroke="#e8dcc0" strokeWidth="7" strokeLinecap="round" />;
}

export default function Tallado({ onListo }: { readonly onListo: () => void }) {
  const [fase, setFase] = useState<Fase>("percutor");
  const [mensaje, setMensaje] = useState("Ella te pasa una piedra. Primero, ¿con qué vas a golpear?");
  const [quitadas, setQuitadas] = useState<readonly number[]>([]);
  const [volando, setVolando] = useState<number | null>(null);
  const [retoques, setRetoques] = useState<readonly number[]>([]);

  function elegir(h: Herramienta) {
    if (fase !== "percutor" && fase !== "herramienta-fina") return;
    const correcta = fase === "percutor" ? "piedra" : "asta";
    setMensaje(RESPUESTA[fase][h]);
    golpe(h === correcta);
    if (h === correcta) {
      window.setTimeout(() => {
        if (fase === "percutor") {
          setFase("lascas");
          setMensaje("Golpea cerca del borde del núcleo, no en el centro. Saca cuatro lascas.");
        } else {
          setFase("retoque");
          setMensaje("Ahora toques suaves a lo largo del filo.");
        }
      }, 1100);
    }
  }

  function tocar(evento: ReactMouseEvent<SVGSVGElement>) {
    if (fase !== "lascas" && fase !== "retoque") return;
    const svg = evento.currentTarget;
    const matriz = svg.getScreenCTM();
    if (!matriz) return;
    const punto = svg.createSVGPoint();
    punto.x = evento.clientX;
    punto.y = evento.clientY;
    const p = punto.matrixTransform(matriz.inverse());
    const dx = p.x - CENTRO.x;
    const dy = p.y - CENTRO.y;
    const distancia = Math.hypot(dx, dy);
    const angulo = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360;

    if (distancia < BORDE_INTERIOR) {
      golpe(false);
      setMensaje("¡Tong! El golpe rebota. Las lascas salen del borde, donde el ángulo es agudo.");
      return;
    }
    if (distancia > RADIO + 40) return;

    if (fase === "lascas") {
      const i = LASCAS.findIndex(([a, b], k) => angulo >= a && angulo <= b && !quitadas.includes(k));
      if (i < 0) {
        golpe(false);
        setMensaje("Ese lado ya está trabajado, o el ángulo no ayuda. Prueba otra parte del borde.");
        return;
      }
      golpe(true);
      setVolando(i);
      const nuevas = [...quitadas, i];
      setQuitadas(nuevas);
      setMensaje(nuevas.length < LASCAS_NECESARIAS ? `¡Clac! Una lasca. Van ${nuevas.length} de ${LASCAS_NECESARIAS}.` : "Tienes un buen filo. Pero está irregular…");
      if (nuevas.length >= LASCAS_NECESARIAS) {
        window.setTimeout(() => {
          setFase("herramienta-fina");
          setMensaje("Para afinarlo, ¿qué usas ahora?");
        }, 1200);
      }
      return;
    }

    golpe(true);
    const nuevos = [...retoques, angulo];
    setRetoques(nuevos);
    if (nuevos.length >= RETOQUES_NECESARIOS) {
      setFase("listo");
      setMensaje("Ya está. Tu propio raspador. Torpe, pero funciona.");
    } else {
      setMensaje(`Bien. ${RETOQUES_NECESARIOS - nuevos.length} toques más.`);
    }
  }

  const eligiendo = fase === "percutor" || fase === "herramienta-fina";

  return (
    <section className="tallado" aria-labelledby="tallado-titulo">
      <div className="tallado__hoja">
        <h2 id="tallado-titulo" className="objeto__titulo">
          Talla tu herramienta
        </h2>
        <svg className={`tallado__nucleo${fase === "lascas" || fase === "retoque" ? " tallado__nucleo--activo" : ""}`} viewBox="0 0 400 330" onClick={tocar} role="img" aria-label="Núcleo de piedra: toca cerca del borde para golpear">
          <rect width="400" height="330" fill={FONDO} />
          <circle cx={CENTRO.x} cy={CENTRO.y} r={RADIO} fill="#9b978d" stroke={TINTA} strokeWidth="5" />
          <circle cx={CENTRO.x - 30} cy={CENTRO.y - 30} r="40" fill="#aaa69c" />
          {quitadas.map((i) => {
            const [a, b] = LASCAS[i] ?? [0, 0];
            return <path key={`cicatriz-${i}`} d={arco(a, b, RADIO + 6, RADIO - 26)} fill={FONDO} stroke={TINTA} strokeWidth="4" strokeLinejoin="round" />;
          })}
          {quitadas.map((i) => {
            const [a, b] = LASCAS[i] ?? [0, 0];
            return <path key={`lasca-${i}`} className={volando === i ? "lasca lasca--vuela" : "lasca"} d={arco(a, b, RADIO, RADIO - 26)} fill="#8d8a80" stroke={TINTA} strokeWidth="3" style={{ ["--dir" as string]: `${(a + b) / 2}deg` }} />;
          })}
          {retoques.map((g, i) => {
            const r = RADIO - 22;
            const x = CENTRO.x + Math.cos((g * Math.PI) / 180) * r;
            const y = CENTRO.y + Math.sin((g * Math.PI) / 180) * r;
            return <path key={i} d={`M${x - 6} ${y} l6 -8 l6 8 z`} fill={TINTA} />;
          })}
        </svg>
        <p className="objeto__detalle" aria-live="polite">
          {mensaje}
        </p>
        {eligiendo && (
          <div className="tallado__herramientas" role="group" aria-label="Elige una herramienta">
            {HERRAMIENTAS.map((h) => (
              <button key={h.id} type="button" className="boton boton--blanco tallado__herramienta" onClick={() => elegir(h.id)}>
                <svg viewBox="0 0 60 60" aria-hidden="true">
                  <IconoHerramienta id={h.id} />
                </svg>
                {h.nombre}
              </button>
            ))}
          </div>
        )}
        {fase === "listo" && (
          <button type="button" className="boton" onClick={onListo} autoFocus>
            Guardar tu raspador
          </button>
        )}
      </div>
    </section>
  );
}
