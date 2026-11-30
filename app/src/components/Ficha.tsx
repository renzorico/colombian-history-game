import { useEffect, useState } from "react";
import type { Hallazgo, Tipo } from "../data/hallazgos";

const TIPO_LABEL: Record<Tipo, { label: string; ayuda: string }> = {
  fact: { label: "Hecho", ayuda: "Documentado directamente en las fuentes." },
  interpretation: { label: "Interpretación", ayuda: "Una lectura de los hechos hecha por historiadores." },
  debate: { label: "Debate", ayuda: "Las fuentes o los expertos no coinciden." },
};

interface Props {
  readonly hallazgo: Hallazgo;
  readonly coleccionado: boolean;
  readonly onResuelto: () => void;
  readonly onCerrar: () => void;
}

export default function Ficha({ hallazgo, coleccionado, onResuelto, onCerrar }: Props) {
  const [elegida, setElegida] = useState<number | null>(null);
  const tipo = TIPO_LABEL[hallazgo.tipo];
  const { reto } = hallazgo;
  const acierto = elegida === reto.correcta;

  useEffect(() => setElegida(null), [hallazgo.id]);

  function responder(indice: number) {
    setElegida(indice);
    if (indice === reto.correcta) onResuelto();
  }

  return (
    <article className="ficha" aria-labelledby="ficha-titulo">
      <button type="button" className="ficha__cerrar" onClick={onCerrar} aria-label="Cerrar ficha">
        ×
      </button>
      <p className="ficha__meta">
        {hallazgo.fecha} · {hallazgo.lugar}
      </p>
      <h2 id="ficha-titulo">{hallazgo.titulo}</h2>
      <p className={`etiqueta etiqueta--${hallazgo.tipo}`} title={tipo.ayuda}>
        {tipo.label}
      </p>
      <p className="ficha__texto">{hallazgo.texto}</p>

      <details className="ficha__fuentes">
        <summary>¿Cómo lo sabemos?</summary>
        <p className="aviso">
          Prototipo: este texto aún no ha pasado la verificación. Fuentes por investigar:
        </p>
        <p>{hallazgo.fuentePorInvestigar}</p>
        <p className="ficha__tipo-ayuda">
          <strong>{tipo.label}:</strong> {tipo.ayuda}
        </p>
      </details>

      <section className="reto" aria-labelledby="reto-pregunta">
        <h3 id="reto-pregunta">
          {coleccionado ? "Lámina en tu álbum ✓" : "Reto: consigue la lámina"}
        </h3>
        <p>{reto.pregunta}</p>
        <div className="reto__opciones">
          {reto.opciones.map((opcion, indice) => {
            const estado =
              elegida === null ? "" : indice === reto.correcta ? " opcion--correcta" : indice === elegida ? " opcion--error" : "";
            return (
              <button
                key={opcion}
                type="button"
                className={`opcion${estado}`}
                onClick={() => responder(indice)}
                disabled={acierto}
              >
                {opcion}
              </button>
            );
          })}
        </div>
        {elegida !== null && (
          <p className={acierto ? "reto__resultado reto__resultado--bien" : "reto__resultado"} role="status">
            {acierto ? "¡Correcto! " : "No es esa. Intenta de nuevo. "}
            {acierto && reto.explicacion}
          </p>
        )}
      </section>
    </article>
  );
}
