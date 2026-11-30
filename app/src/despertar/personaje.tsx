// The player's character, drawn in comic ink from parts. Outfits change with the era.
export type Trato = "el" | "ella";
export type Peinado = "corto" | "rapado" | "rizos" | "largo" | "trenzas" | "mono";
export type Ropa = "hoy" | "t1";
export type Gesto = "normal" | "sorpresa" | "sonrisa";

export interface Jugador {
  readonly nombre: string;
  readonly trato: Trato;
  readonly piel: number;
  readonly peinado: Peinado;
  readonly colorPelo: number;
}

export const PIELES = ["#f2d0b1", "#e0b08a", "#c68a5e", "#a86f48", "#8a5536", "#5e3a24"] as const;
export const COLORES_PELO = ["#1b1418", "#4a2f22", "#8a5a2b", "#c98a3a", "#b8b2aa"] as const;
export const PEINADOS: readonly { id: Peinado; nombre: string }[] = [
  { id: "corto", nombre: "Corto" },
  { id: "rapado", nombre: "Rapado" },
  { id: "rizos", nombre: "Rizos" },
  { id: "largo", nombre: "Largo" },
  { id: "trenzas", nombre: "Trenzas" },
  { id: "mono", nombre: "Moño" },
];

const TINTA = "#1b1418";
const T = { stroke: TINTA, strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/** Spanish agreement for the player's character: g(jugador, "despierto", "despierta"). */
export function g(jugador: Jugador, el: string, ella: string): string {
  return jugador.trato === "ella" ? ella : el;
}

function PeloAtras({ peinado, color }: { peinado: Peinado; color: string }) {
  if (peinado === "largo") return <path d="M34 40 Q30 92 42 104 L78 104 Q90 92 86 40 Z" fill={color} {...T} />;
  if (peinado === "trenzas")
    return (
      <g fill={color} {...T}>
        <path d="M36 52 Q30 80 38 98 Q44 92 42 56 Z" />
        <path d="M84 52 Q90 80 82 98 Q76 92 78 56 Z" />
      </g>
    );
  return null;
}

function PeloDelante({ peinado, color }: { peinado: Peinado; color: string }) {
  switch (peinado) {
    case "rapado":
      return <path d="M38 42 Q60 22 82 42 Q80 34 60 30 Q40 34 38 42 Z" fill={color} {...T} />;
    case "rizos":
      return (
        <g fill={color} {...T}>
          {[38, 48, 58, 68, 78].map((x, i) => (
            <circle key={x} cx={x + 2} cy={i % 2 ? 30 : 36} r="10" />
          ))}
          <circle cx="36" cy="48" r="8" />
          <circle cx="84" cy="48" r="8" />
        </g>
      );
    case "mono":
      return (
        <g fill={color} {...T}>
          <circle cx="60" cy="18" r="11" />
          <path d="M36 50 Q36 26 60 26 Q84 26 84 50 Q74 36 60 36 Q46 36 36 50 Z" />
        </g>
      );
    case "largo":
    case "trenzas":
      return <path d="M35 54 Q34 26 60 25 Q86 26 85 54 Q78 38 64 36 Q56 44 42 44 Q38 48 35 54 Z" fill={color} {...T} />;
    default:
      return <path d="M36 50 Q34 26 60 25 Q86 26 84 48 Q76 38 68 40 Q58 34 48 40 Q42 42 36 50 Z" fill={color} {...T} />;
  }
}

function Cara({ gesto }: { gesto: Gesto }) {
  return (
    <g>
      {gesto === "sorpresa" ? (
        <>
          <circle cx="51" cy="56" r="3.4" fill="#fff" {...T} strokeWidth={2} />
          <circle cx="69" cy="56" r="3.4" fill="#fff" {...T} strokeWidth={2} />
          <ellipse cx="60" cy="70" rx="4" ry="5" fill={TINTA} />
        </>
      ) : (
        <>
          <circle cx="51" cy="57" r="2.6" fill={TINTA} />
          <circle cx="69" cy="57" r="2.6" fill={TINTA} />
          <path d={gesto === "sonrisa" ? "M51 67 Q60 75 69 67" : "M53 69 Q60 71 67 69"} fill="none" {...T} strokeWidth={2.5} />
        </>
      )}
      <path d="M46 49 L55 48 M65 48 L74 49" {...T} strokeWidth={2.5} />
    </g>
  );
}

function Ropa({ ropa }: { ropa: Ropa }) {
  if (ropa === "t1") {
    // Hide cloak and fibre wrap given by the group in Season 1 (prototype design, to research).
    return (
      <g {...T}>
        <path d="M44 152 L42 188 L54 188 L58 152 Z M62 152 L66 188 L78 188 L76 152 Z" fill="#8a5a3c" />
        <path d="M38 92 Q60 84 82 92 L88 150 Q60 160 32 150 Z" fill="#a9744a" />
        <path d="M34 140 L40 156 M44 146 L46 160 M56 148 L56 162 M66 148 L66 162 M76 146 L74 160 M86 140 L80 156" fill="none" strokeWidth={2.5} />
        <path d="M40 96 Q60 112 80 96" fill="none" strokeWidth={2.5} />
        <path d="M38 186 L56 186 M64 186 L80 186" strokeWidth={5} />
      </g>
    );
  }
  return (
    <g {...T}>
      <path d="M44 148 L40 188 L56 188 L60 150 Z M60 150 L64 188 L80 188 L76 148 Z" fill="#2e5d8c" />
      <path d="M38 186 L58 186 L58 194 L36 194 Z M62 186 L82 186 L84 194 L62 194 Z" fill="#fff" />
      <path d="M38 92 Q60 84 82 92 L86 150 L34 150 Z" fill="#e0442e" />
      <path d="M48 92 Q60 104 72 92" fill="none" strokeWidth={2.5} />
      <path d="M52 120 L68 120 L66 134 L54 134 Z" fill="#c23a27" />
    </g>
  );
}

export function Personaje({
  jugador,
  ropa = "hoy",
  gesto = "normal",
  x = 0,
  y = 0,
  escala = 1,
  espejo = false,
}: {
  readonly jugador: Jugador;
  readonly ropa?: Ropa;
  readonly gesto?: Gesto;
  readonly x?: number;
  readonly y?: number;
  readonly escala?: number;
  readonly espejo?: boolean;
}) {
  const piel = PIELES[jugador.piel] ?? PIELES[2];
  const pelo = COLORES_PELO[jugador.colorPelo] ?? COLORES_PELO[0];
  return (
    <g transform={`translate(${x} ${y}) scale(${espejo ? -escala : escala} ${escala}) translate(-60 -196)`}>
      <ellipse cx="60" cy="194" rx="30" ry="5" fill="rgba(27,20,24,0.25)" />
      <PeloAtras peinado={jugador.peinado} color={pelo} />
      <path d="M36 98 Q26 124 30 146" fill="none" stroke={TINTA} strokeWidth={13} strokeLinecap="round" />
      <path d="M36 98 Q26 124 30 146" fill="none" stroke={piel} strokeWidth={7} strokeLinecap="round" />
      <path d="M84 98 Q94 124 90 146" fill="none" stroke={TINTA} strokeWidth={13} strokeLinecap="round" />
      <path d="M84 98 Q94 124 90 146" fill="none" stroke={piel} strokeWidth={7} strokeLinecap="round" />
      <Ropa ropa={ropa} />
      <rect x="54" y="78" width="12" height="14" fill={piel} {...T} />
      <ellipse cx="60" cy="56" rx="24" ry="27" fill={piel} {...T} />
      <PeloDelante peinado={jugador.peinado} color={pelo} />
      <Cara gesto={gesto} />
    </g>
  );
}
