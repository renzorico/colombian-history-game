import { useEffect, useState } from "react";
import type { Capitulo } from "../../game/types";

const LINE_DELAY_MS = 1700;

export default function Intro({ capitulo, onEmpezar }: { readonly capitulo: Capitulo; readonly onEmpezar: () => void }) {
  const [lineas, setLineas] = useState(1);

  useEffect(() => {
    if (lineas >= capitulo.intro.length) return;
    const timer = window.setTimeout(() => setLineas((n) => n + 1), LINE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [lineas, capitulo.intro.length]);

  const completa = lineas >= capitulo.intro.length;
  const inicio = capitulo.lugares.find((l) => l.id === capitulo.inicio);

  return (
    <div className="sobre-lamina" role="dialog" aria-modal="true" aria-labelledby="intro-titulo">
      <div className="sobre-lamina__hoja">
        <h1 id="intro-titulo" className="intro__titulo">
          {capitulo.titulo}
        </h1>
        <p className="intro__subtitulo">{capitulo.subtitulo}</p>
        <div aria-live="polite">
          {capitulo.intro.slice(0, lineas).map((linea) => (
            <p key={linea} className="intro__linea">
              {linea}
            </p>
          ))}
        </div>
        <div className="intro__acciones">
          {completa ? (
            <button type="button" className="rotulo" onClick={onEmpezar} autoFocus>
              Zarpar de {inicio?.nombre ?? "puerto"}
            </button>
          ) : (
            <button type="button" className="rotulo rotulo--sutil" onClick={() => setLineas(capitulo.intro.length)}>
              Leer todo
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
