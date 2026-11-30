import { medalla, type Estado } from "../../game/state";
import type { Capitulo } from "../../game/types";
import { Sello } from "./Grabados";

const MEDALLA = { oro: "Sello de oro", plata: "Sello de plata", bronce: "Sello de bronce" } as const;

export default function Final({
  capitulo,
  estado,
  onReiniciar,
}: {
  readonly capitulo: Capitulo;
  readonly estado: Estado;
  readonly onReiniciar: () => void;
}) {
  const m = medalla(capitulo, estado.jornadas);
  const legendarias = capitulo.lugares.filter((l) => l.lamina.rareza === "legendaria");
  const conseguidas = legendarias.filter((l) => estado.visitados.includes(l.id));

  return (
    <div className="sobre-lamina" role="dialog" aria-modal="true" aria-labelledby="final-titulo">
      <div className="sobre-lamina__hoja final">
        <h2 id="final-titulo">{capitulo.titulo}</h2>
        <p className="final__resuelto">Misterio resuelto</p>
        <Sello tipo={m} className="sello-medalla" etiqueta={MEDALLA[m]} />
        <p className="versalitas">{MEDALLA[m]}</p>
        <p className="final__conclusion">{capitulo.deduccion.conclusion}</p>
        <dl className="final__datos">
          <div>
            <dt>Jornadas</dt>
            <dd>
              {estado.jornadas}
              <small> / oro ≤ {capitulo.parOro}</small>
            </dd>
          </div>
          <div>
            <dt>Mapa pintado</dt>
            <dd>{Math.round((estado.visitados.length / capitulo.lugares.length) * 100)}%</dd>
          </div>
          <div>
            <dt>Láminas legendarias</dt>
            <dd>
              {conseguidas.length}/{legendarias.length}
            </dd>
          </div>
        </dl>
        <p className="final__siguiente">Próxima lámina: la conquista del altiplano, en preparación.</p>
        <div className="acciones">
          <button type="button" className="rotulo rotulo--sutil" onClick={onReiniciar}>
            Repetir por un sello mejor
          </button>
          <a className="rotulo" href="/">
            Volver al índice
          </a>
        </div>
      </div>
    </div>
  );
}
