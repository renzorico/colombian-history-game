// Drawn marks in the plate's engraving style: one stroke weight, ink colour from currentColor.
import type { Rareza } from "../../game/types";

export function IconoVolver() {
  return (
    <svg className="icono" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 12.5 C14 12 9 12.2 4.5 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M9 7 C7.5 9 6 10.6 4.5 12 C6 13.4 7.5 15 9 17" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

const TINTA_SELLO: Record<Rareza | "oro" | "plata" | "bronce", { trazo: string; fondo: string }> = {
  comun: { trazo: "var(--tinta-sepia)", fondo: "transparent" },
  rara: { trazo: "var(--prusia)", fondo: "var(--prusia-lavado)" },
  legendaria: { trazo: "var(--tinta)", fondo: "var(--gutagamba)" },
  oro: { trazo: "var(--tinta)", fondo: "var(--gutagamba)" },
  plata: { trazo: "var(--grafito)", fondo: "var(--papel-hondo)" },
  bronce: { trazo: "var(--tinta-sepia)", fondo: "rgba(168, 123, 51, 0.25)" },
};

/** A wax-and-ink seal with a compass-rose mark: rarity and medals are seals, not badges. */
export function Sello({ tipo, className, etiqueta }: { readonly tipo: keyof typeof TINTA_SELLO; readonly className?: string; readonly etiqueta?: string }) {
  const { trazo, fondo } = TINTA_SELLO[tipo];
  const dientes = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    return `${50 + Math.cos(a) * 44},${50 + Math.sin(a) * 44} ${50 + Math.cos(a + 0.13) * 48},${50 + Math.sin(a + 0.13) * 48}`;
  });
  return (
    <svg className={className} viewBox="0 0 100 100" role={etiqueta ? "img" : undefined} aria-label={etiqueta} aria-hidden={etiqueta ? undefined : true}>
      <circle cx="50" cy="50" r="44" fill={fondo} stroke={trazo} strokeWidth="2" />
      <polyline points={dientes.join(" ")} fill="none" stroke={trazo} strokeWidth="1" opacity="0.6" />
      <circle cx="50" cy="50" r="36" fill="none" stroke={trazo} strokeWidth="1" />
      <path d="M50 20 L55 45 L80 50 L55 55 L50 80 L45 55 L20 50 L45 45 Z" fill={trazo} opacity="0.85" />
      <path d="M50 32 L52 48 L68 50 L52 52 L50 68 L48 52 L32 50 L48 48 Z" fill={fondo === "transparent" ? "var(--papel)" : fondo} />
      <circle cx="50" cy="50" r="3" fill={trazo} />
    </svg>
  );
}
