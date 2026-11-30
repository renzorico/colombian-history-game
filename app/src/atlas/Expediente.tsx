import { useEffect, useRef } from "react";
import type { Sitio } from "./datos";

export default function Expediente({ sitio, onCerrar }: { readonly sitio: Sitio; readonly onCerrar: () => void }) {
  const panel = useRef<HTMLElement>(null);
  useEffect(() => panel.current?.focus({ preventScroll: true }), [sitio.id]);

  return (
    <article ref={panel} tabIndex={-1} className="expediente" aria-labelledby="expediente-titulo">
      <p className="expediente__lugar">
        {sitio.region} · {sitio.fecha}
      </p>
      <h2 id="expediente-titulo">{sitio.nombre}</h2>
      <section>
        <h3>Qué se encontró</h3>
        <p>{sitio.hallazgo}</p>
      </section>
      <section>
        <h3>Cómo se fecha</h3>
        <p>{sitio.comoSeFecha}</p>
      </section>
      <section className="expediente__debate">
        <h3>Qué se debate</h3>
        <p>{sitio.debate}</p>
      </section>
      <div className="expediente__evidencia" role="status">
        <span>Evidencia añadida</span>
        <strong>{sitio.evidencia.titulo}</strong>
        <p>{sitio.evidencia.resumen}</p>
      </div>
      <details className="expediente__fuentes">
        <summary>¿Cómo lo sabemos?</summary>
        <p>Prototipo, aún sin verificar. Dónde investigar: {sitio.fuentePorInvestigar}</p>
      </details>
      <button type="button" className="accion" onClick={onCerrar}>
        Volver al mapa
      </button>
    </article>
  );
}
