import { useEffect, useRef } from "react";
import type { Lugar, Rareza } from "../../game/types";
import { Sello } from "./Grabados";

const RAREZA: Record<Rareza, string> = { comun: "Lámina común", rara: "Lámina rara", legendaria: "Lámina legendaria" };

function anio(valor: number): string {
  return valor < 0 ? `${-valor + 1} a. C.` : String(valor);
}

export default function Escena({ lugar, onSeguir }: { readonly lugar: Lugar; readonly onSeguir: () => void }) {
  const hoja = useRef<HTMLElement>(null);
  // Focus the plate itself, without scrolling, so it opens at its title (autoFocus on the
  // button at the bottom scrolled the sheet past the title on phones).
  useEffect(() => hoja.current?.focus({ preventScroll: true }), [lugar.id]);
  return (
    <div className="escena-lamina">
      <article ref={hoja} tabIndex={-1} className="escena-lamina__hoja" aria-labelledby="escena-titulo">
        <p className="escena-lamina__anio">
          {lugar.nombre}
          <strong>{anio(lugar.anio)}</strong>
        </p>
        <h2 id="escena-titulo">{lugar.escena.titulo}</h2>
        <p className="escena-lamina__testigo">{lugar.escena.testigo}</p>
        <p className="escena-lamina__texto">{lugar.escena.texto}</p>

        <p className={lugar.pista.tipo === "clave" ? "pista-nota pista-nota--clave" : "pista-nota"}>
          <strong>{lugar.pista.tipo === "clave" ? "Pista clave." : "Pista."}</strong>
          {lugar.pista.texto}
        </p>

        <div className={`lamina-ganada lamina-ganada--${lugar.lamina.rareza}`}>
          <Sello tipo={lugar.lamina.rareza} className="lamina-ganada__sello" />
          <p>
            <strong>{lugar.lamina.titulo}</strong> <span className="lamina-ganada__rareza">· {RAREZA[lugar.lamina.rareza].toLowerCase()}</span>
          </p>
        </div>

        <details className="fuentes">
          <summary>
            <svg viewBox="0 0 14 14" aria-hidden="true">
              <path d="M4 2 L10 7 L4 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            ¿Cómo lo sabemos?
          </summary>
          <p className="fuentes__aviso">Prototipo: este texto aún no ha pasado la verificación. Dónde investigar:</p>
          <p>{lugar.fuentePorInvestigar}</p>
        </details>

        <button type="button" className="rotulo" onClick={onSeguir}>
          Seguir la expedición
        </button>
      </article>
    </div>
  );
}
