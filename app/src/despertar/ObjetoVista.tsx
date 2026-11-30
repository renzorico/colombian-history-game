// Examine an object up close: tap its details to learn what an archaeologist reads in them.
import { useState } from "react";
import type { PuntoInteres } from "./historia";

type Objeto = NonNullable<PuntoInteres["objeto"]>;
const TINTA = "#1b1418";
const T = { stroke: TINTA, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

function Dibujo({ dibujo }: { readonly dibujo: Objeto["dibujo"] }) {
  if (dibujo === "piel") {
    return (
      <g {...T}>
        <rect x="40" y="40" width="320" height="240" fill="#8a5a3c" />
        <path d="M70 70 Q200 40 330 70 Q350 160 330 250 Q200 280 70 250 Q50 160 70 70 Z" fill="#d9a873" />
        {[[70, 70], [330, 70], [330, 250], [70, 250], [200, 52], [200, 268]].map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r="8" fill={TINTA} />
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M${200 + i * 14} 160 l40 70`} fill="none" stroke="#a37446" strokeWidth={4} />
        ))}
      </g>
    );
  }
  return (
    <g {...T}>
      <path d="M90 250 Q60 160 120 90 Q190 30 290 70 Q350 100 340 200 Q330 260 250 280 Q160 300 90 250 Z" fill="#9b978d" />
      <path d="M120 90 Q190 30 290 70 Q350 100 340 200" fill="none" stroke="#6f6b63" strokeWidth={10} />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M${140 + i * 22} ${78 - Math.sin(i / 2) * 18} l6 18`} fill="none" strokeWidth={3} />
      ))}
      <path d="M150 220 Q170 190 200 205" fill="none" strokeWidth={3} />
      <path d="M300 180 Q320 220 300 250" fill="none" stroke="#ffffff" strokeWidth={4} opacity="0.7" />
    </g>
  );
}

export default function ObjetoVista({ objeto, onCerrar }: { readonly objeto: Objeto; readonly onCerrar: () => void }) {
  const [vistos, setVistos] = useState<ReadonlySet<number>>(new Set());
  const [activo, setActivo] = useState<number | null>(null);
  const detalle = activo === null ? null : objeto.detalles[activo];

  return (
    <section className="objeto" role="dialog" aria-modal="true" aria-labelledby="objeto-titulo" onPointerDown={(e) => e.stopPropagation()}>
      <div className="objeto__hoja">
        <h2 id="objeto-titulo" className="objeto__titulo">
          {objeto.titulo}
        </h2>
        <p className="objeto__texto">{objeto.texto}</p>
        <svg className="objeto__dibujo" viewBox="0 0 400 320" role="img" aria-label={objeto.titulo}>
          <Dibujo dibujo={objeto.dibujo} />
          {objeto.detalles.map((d, i) => (
            <g
              key={d.titulo}
              className={`detalle${vistos.has(i) ? " detalle--visto" : ""}${activo === i ? " detalle--activo" : ""}`}
              role="button"
              tabIndex={0}
              aria-label={`Detalle ${i + 1}: ${vistos.has(i) ? d.titulo : "sin descubrir"}`}
              onClick={() => {
                setActivo(i);
                setVistos((v) => new Set(v).add(i));
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  setActivo(i);
                  setVistos((v) => new Set(v).add(i));
                }
              }}
            >
              <circle cx={d.x} cy={d.y} r="22" />
              <text x={d.x} y={d.y + 8} textAnchor="middle">
                {i + 1}
              </text>
            </g>
          ))}
        </svg>
        <p className="objeto__detalle" aria-live="polite">
          {detalle ? (
            <>
              <strong>{detalle.titulo}.</strong> {detalle.texto}
            </>
          ) : (
            `Detalles encontrados: ${vistos.size} de ${objeto.detalles.length}. Toca los números.`
          )}
        </p>
        <details className="objeto__fuente">
          <summary>¿Cómo lo sabemos?</summary>
          <p>Prototipo, aún sin verificar. Dónde investigar: {objeto.fuentePorInvestigar}</p>
        </details>
        <button type="button" className="boton" onClick={onCerrar}>
          {vistos.size === objeto.detalles.length ? "¡Todo visto! Volver" : "Volver"}
        </button>
      </div>
    </section>
  );
}
