// Comic-ink scenes for "El despertar". Each scene is layered SVG; every <Capa> moves with the
// camera times its depth (styles/comic.css), so camera beats produce parallax.
// PROTOTYPE ART: landscapes, animals and people are drawn from general knowledge and must be
// checked against sources (El Abra, Tibitó, Tequendama) before release.
import type { CSSProperties, ReactNode } from "react";
import { Personaje, type Gesto, type Jugador, type Ropa } from "./personaje";

const TINTA = "#1b1418";
const T = { stroke: TINTA, strokeWidth: 4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export type EscenaId = "museo" | "llanura" | "refugio" | "campamento" | "fogata";

export interface Camara {
  readonly x: number;
  readonly y: number;
  readonly zoom: number;
}

/** Where the player stands when exploring; scenes fall back to their own staging. */
export interface Posicion {
  readonly x: number;
  readonly y: number;
  readonly espejo: boolean;
  readonly andando: boolean;
}

export interface PropsEscena {
  readonly jugador: Jugador;
  readonly ropa: Ropa;
  readonly gesto: Gesto;
  readonly variante?: string | undefined;
  readonly pos?: Posicion | undefined;
  /** Drawn in the foreground layer (hotspots), so it moves with the camera like the characters. */
  readonly extra?: ReactNode;
}

/** Perspective: further up the floor = further away = smaller. */
export function escalaEn(y: number): number {
  return 1.5 + ((y - 700) / 220) * 1.0;
}

function Capa({ d, frente = false, children }: { readonly d: number; readonly frente?: boolean; readonly children: ReactNode }) {
  return (
    <g className="capa" data-frente={frente || undefined} style={{ "--d": d } as CSSProperties}>
      {children}
    </g>
  );
}

// Members of the group the player meets: fixed looks, Season 1 clothing.
const GRUPO: readonly Jugador[] = [
  { nombre: "", trato: "ella", piel: 3, peinado: "largo", colorPelo: 0 },
  { nombre: "", trato: "el", piel: 4, peinado: "corto", colorPelo: 0 },
  { nombre: "", trato: "ella", piel: 3, peinado: "trenzas", colorPelo: 1 },
  { nombre: "", trato: "el", piel: 2, peinado: "rizos", colorPelo: 0 },
];

function Mastodonte({ x, y, s = 1, espejo = false }: { x: number; y: number; s?: number; espejo?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${espejo ? -s : s} ${s})`} {...T}>
      <path d="M-120 -40 Q-130 -150 -20 -160 Q90 -170 110 -80 Q120 -40 100 -10 L-110 -10 Z" fill="#6b4e3d" />
      <path d="M-110 -10 L-110 60 L-80 60 L-78 -10 M-40 -10 L-38 60 L-10 60 L-12 -10 M40 -10 L42 60 L70 60 L68 -10 M80 -14 L84 60 L110 60 L106 -16" fill="#5a4033" />
      <path d="M100 -90 Q170 -100 170 -20 Q172 30 150 70" fill="none" stroke={TINTA} strokeWidth={20} />
      <path d="M100 -90 Q170 -100 170 -20 Q172 30 150 70" fill="none" stroke="#5a4033" strokeWidth={12} />
      <path d="M120 -40 Q190 -30 210 -90" fill="none" stroke={TINTA} strokeWidth={12} />
      <path d="M120 -40 Q190 -30 210 -90" fill="none" stroke="#f3ead2" strokeWidth={6} />
      <circle cx="128" cy="-96" r="5" fill={TINTA} />
    </g>
  );
}

function Frailejon({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} {...T} strokeWidth={3}>
      <path d="M-8 0 L-8 -60 L8 -60 L8 0 Z" fill="#7a6a52" />
      {[-50, -25, 0, 25, 50].map((a) => (
        <path key={a} d="M0 -62 Q4 -100 0 -118 Q-4 -100 0 -62" fill="#b9c4a6" transform={`rotate(${a} 0 -62)`} />
      ))}
    </g>
  );
}

function Museo({ jugador, ropa, gesto, variante }: PropsEscena) {
  const guia: Jugador = { nombre: "", trato: "el", piel: 1, peinado: "rapado", colorPelo: 4 };
  return (
    <>
      <Capa d={0.2}>
        <rect x="-400" y="-300" width="2400" height="1500" fill="#ffb547" />
        <path d="M-400 -300 L2000 -300 L2000 560 L-400 560 Z" fill="#ffc96b" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={-120 + i * 330} y="80" width="200" height="300" rx="8" fill="#f7a23a" {...T} />
        ))}
        <text x="1320" y="150" fontFamily="Bangers" fontSize="64" fill="#fff" stroke={TINTA} strokeWidth="3" paintOrder="stroke">
          SALA 1 · PRIMEROS POBLADORES
        </text>
      </Capa>
      <Capa d={0.6}>
        <rect x="-400" y="560" width="2400" height="700" fill="#d8862a" />
        <path d="M-400 560 L2000 560" {...T} />
        <g transform="translate(980 430)">
          <rect x="-150" y="0" width="300" height="230" fill="#8c5a2b" {...T} />
          <rect x="-170" y="-170" width="340" height="180" fill="rgba(200,235,240,0.55)" {...T} />
          <path d="M-140 -150 L-100 -100 M-110 -160 L-60 -100" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
          <path d="M-30 -40 L10 -95 L50 -40 Q10 -25 -30 -40 Z" fill={variante === "brilla" ? "#ffe066" : "#8d8a80"} {...T} />
          {variante === "brilla" && <circle cx="10" cy="-60" r="70" fill="none" stroke="#fff" strokeWidth={6} strokeDasharray="8 14" />}
        </g>
      </Capa>
      <Capa d={1}>
        <Personaje jugador={guia} ropa="hoy" x={1340} y={860} escala={2.2} espejo />
        <Personaje jugador={jugador} ropa={ropa} gesto={gesto} x={660} y={880} escala={2.4} />
      </Capa>
    </>
  );
}

function Llanura({ jugador, ropa, gesto, variante }: PropsEscena) {
  const tumbado = variante === "tumbado";
  return (
    <>
      <Capa d={0.1}>
        <rect x="-400" y="-300" width="2400" height="1500" fill="#f4c26b" />
        <rect x="-400" y="-300" width="2400" height="420" fill="#f7d58e" />
        <circle cx="1180" cy="250" r="80" fill="#fff3c4" {...T} />
      </Capa>
      <Capa d={0.25}>
        <path d="M-400 520 L-120 280 L120 430 L360 220 L600 400 L860 250 L1120 420 L1380 230 L1640 380 L2000 300 L2000 620 L-400 620 Z" fill="#8b8fa8" {...T} />
        <path d="M-120 280 L-60 330 L-160 330 Z M360 220 L420 270 L300 270 Z M1380 230 L1440 280 L1320 280 Z" fill="#fff" {...T} strokeWidth={3} />
      </Capa>
      <Capa d={0.45}>
        <path d="M-400 600 Q300 540 800 590 T2000 570 L2000 760 L-400 760 Z" fill="#9aa771" {...T} />
        <Mastodonte x={1260} y={600} s={0.55} />
        <Mastodonte x={1500} y={620} s={0.42} espejo />
      </Capa>
      <Capa d={0.8}>
        <path d="M-400 720 Q400 680 900 720 T2000 700 L2000 1300 L-400 1300 Z" fill="#c7b56b" {...T} />
        <Frailejon x={240} y={800} s={1.3} />
        <Frailejon x={1450} y={830} s={1.6} />
        <Frailejon x={1620} y={790} s={1.1} />
      </Capa>
      <Capa d={1}>
        {tumbado ? (
          <g transform="translate(780 870) rotate(-82)">
            <Personaje jugador={jugador} ropa={ropa} gesto={gesto} escala={2.2} />
          </g>
        ) : (
          <Personaje jugador={jugador} ropa={ropa} gesto={gesto} x={760} y={900} escala={2.4} />
        )}
        {[100, 380, 1100, 1700].map((x) => (
          <path key={x} d={`M${x} 900 l10 -60 l10 60 l10 -48 l10 48`} fill="none" {...T} strokeWidth={3} />
        ))}
      </Capa>
    </>
  );
}

function Refugio({ jugador, ropa, gesto }: PropsEscena) {
  return (
    <>
      <Capa d={0.15}>
        <rect x="-400" y="-300" width="2400" height="1500" fill="#f0b86a" />
      </Capa>
      <Capa d={0.5}>
        <path d="M-400 -300 L2000 -300 L2000 260 Q1500 200 1300 330 Q900 460 500 300 Q200 180 -400 260 Z" fill="#7d6a5c" {...T} />
        <path d="M200 120 Q400 60 600 140 M900 100 Q1100 40 1300 120" fill="none" {...T} strokeWidth={3} />
        <path d="M-400 600 Q600 520 2000 600 L2000 1300 L-400 1300 Z" fill="#a38a6a" {...T} />
      </Capa>
      <Capa d={0.85}>
        <ellipse cx="980" cy="760" rx="120" ry="34" fill="#4b3a30" {...T} />
        <path d="M920 750 L960 730 L1000 752 L1040 728" fill="none" stroke="#bfb7ad" strokeWidth={6} />
        {[[860, 820], [1120, 800], [1060, 860], [900, 880]].map(([x, y]) => (
          <path key={`${x}-${y}`} d={`M${x} ${y} l18 -26 l16 24 q-16 8 -34 2 z`} fill="#9b978d" {...T} strokeWidth={3} />
        ))}
      </Capa>
      <Capa d={1}>
        <Personaje jugador={jugador} ropa={ropa} gesto={gesto} x={520} y={920} escala={2.4} />
      </Capa>
    </>
  );
}

function Campamento({ jugador, ropa, gesto, variante, pos, extra }: PropsEscena) {
  return (
    <>
      <Capa d={0.15}>
        <rect x="-400" y="-300" width="2400" height="1500" fill="#f4c26b" />
        <path d="M1150 120 Q1110 60 1160 10 Q1210 -40 1170 -110" fill="none" stroke="#fff" strokeWidth={22} strokeLinecap="round" />
      </Capa>
      <Capa d={0.4}>
        <path d="M-400 560 L-100 360 L240 520 L560 330 L900 520 L2000 420 L2000 700 L-400 700 Z" fill="#7d8a5a" {...T} />
        <path d="M1020 640 L1160 380 L1300 640 Z" fill="#a9744a" {...T} />
        <path d="M1160 380 L1140 340 M1160 380 L1186 344" {...T} />
        <path d="M1110 640 L1160 520 L1210 640" fill="#5b3b28" {...T} />
      </Capa>
      <Capa d={0.8}>
        <path d="M-400 660 Q600 600 2000 670 L2000 1300 L-400 1300 Z" fill="#c9a865" {...T} />
        <ellipse cx="1160" cy="760" rx="70" ry="20" fill="#4b3a30" {...T} />
        <path d="M1130 750 Q1160 690 1180 750 Q1200 720 1196 756 Z" fill="#ff8a3d" {...T} strokeWidth={3} />
      </Capa>
      <Capa d={1}>
        <Personaje jugador={GRUPO[0] ?? jugador} ropa="t1" x={1000} y={900} escala={2.2} espejo gesto={variante === "acogida" ? "sonrisa" : "normal"} />
        <Personaje jugador={GRUPO[1] ?? jugador} ropa="t1" x={1260} y={890} escala={2.3} espejo />
        <Personaje jugador={GRUPO[3] ?? jugador} ropa="t1" x={1430} y={910} escala={1.5} espejo gesto="sorpresa" />
      </Capa>
      <Capa d={1} frente>
        {extra}
        {pos ? (
          <g className={pos.andando ? "andando" : undefined}>
            <Personaje jugador={jugador} ropa={ropa} gesto={gesto} x={pos.x} y={pos.y} escala={escalaEn(pos.y)} espejo={pos.espejo} />
          </g>
        ) : (
          <Personaje jugador={jugador} ropa={ropa} gesto={gesto} x={520} y={910} escala={2.4} />
        )}
      </Capa>
    </>
  );
}

function Fogata({ jugador, ropa, gesto }: PropsEscena) {
  return (
    <>
      <Capa d={0.1}>
        <rect x="-400" y="-300" width="2400" height="1500" fill="#1f2a44" />
        {Array.from({ length: 40 }, (_, i) => (
          <circle key={i} cx={(i * 397) % 2200 - 300} cy={(i * 211) % 520 - 200} r={i % 3 === 0 ? 4 : 2} fill="#fff3c4" />
        ))}
      </Capa>
      <Capa d={0.4}>
        <path d="M-400 600 L0 420 L400 560 L800 400 L1200 560 L1600 430 L2000 560 L2000 700 L-400 700 Z" fill="#141a2c" {...T} />
      </Capa>
      <Capa d={0.8}>
        <path d="M-400 680 Q800 640 2000 690 L2000 1300 L-400 1300 Z" fill="#3a2a2a" {...T} />
        <circle cx="900" cy="760" r="260" fill="rgba(255,150,60,0.18)" />
        <ellipse cx="900" cy="790" rx="90" ry="24" fill="#2a1d1a" {...T} />
        <path d="M850 780 Q880 640 910 720 Q930 620 960 780 Z" fill="#ff8a3d" {...T} />
        <path d="M880 778 Q900 700 916 740 Q930 700 940 778 Z" fill="#ffe066" />
      </Capa>
      <Capa d={1}>
        <Personaje jugador={GRUPO[2] ?? jugador} ropa="t1" x={1160} y={900} escala={2.2} espejo gesto="sonrisa" />
        <Personaje jugador={GRUPO[1] ?? jugador} ropa="t1" x={1380} y={920} escala={2.3} espejo />
        <Personaje jugador={jugador} ropa={ropa} gesto={gesto} x={620} y={910} escala={2.4} />
        <g transform="translate(1160 860)">
          <path d="M-60 0 L-20 -54 L20 0 Q-20 14 -60 0 Z" fill="#9b978d" {...T} />
        </g>
      </Capa>
    </>
  );
}

const ESCENAS: Record<EscenaId, (props: PropsEscena) => ReactNode> = {
  museo: Museo,
  llanura: Llanura,
  refugio: Refugio,
  campamento: Campamento,
  fogata: Fogata,
};

export function Escena({ id, camara, ...props }: PropsEscena & { readonly id: EscenaId; readonly camara: Camara }) {
  const Dibujo = ESCENAS[id];
  return (
    <div className="escena" style={{ "--cx": camara.x, "--cy": camara.y, "--zoom": camara.zoom } as CSSProperties}>
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <Dibujo {...props} />
      </svg>
    </div>
  );
}
