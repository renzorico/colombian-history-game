// Reto "Línea": put collected láminas in chronological order (MASTERPLAN §2).
// Buttons move items up and down, so it works with keyboard and touch, no drag-and-drop.
import { useMemo, useState } from "react";
import type { Hallazgo } from "../data/hallazgos";

const CARTAS_POR_RONDA = 5;

interface Props {
  readonly hallazgos: readonly Hallazgo[];
  readonly onResuelto: () => void;
  readonly onSalir: () => void;
}

function barajar<T>(items: readonly T[]): T[] {
  const copia = [...items];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = copia[i];
    const b = copia[j];
    if (a !== undefined && b !== undefined) {
      copia[i] = b;
      copia[j] = a;
    }
  }
  return copia;
}

export default function RetoLinea({ hallazgos, onResuelto, onSalir }: Props) {
  const ronda = useMemo(() => barajar(hallazgos).slice(0, CARTAS_POR_RONDA), [hallazgos]);
  const [orden, setOrden] = useState<Hallazgo[]>(ronda);
  const [comprobado, setComprobado] = useState(false);

  const correcto = orden.every((h, i) => i === 0 || (orden[i - 1]?.anio ?? -Infinity) <= h.anio);

  function mover(indice: number, delta: -1 | 1) {
    const destino = indice + delta;
    if (destino < 0 || destino >= orden.length) return;
    const nuevo = [...orden];
    const a = nuevo[indice];
    const b = nuevo[destino];
    if (a === undefined || b === undefined) return;
    nuevo[indice] = b;
    nuevo[destino] = a;
    setOrden(nuevo);
    setComprobado(false);
  }

  function comprobar() {
    setComprobado(true);
    if (correcto) onResuelto();
  }

  return (
    <section className="reto-linea" aria-labelledby="reto-linea-titulo">
      <h3 id="reto-linea-titulo">Ordena de más antiguo (arriba) a más reciente (abajo)</h3>
      <ol className="reto-linea__lista">
        {orden.map((h, i) => (
          <li key={h.id} className="reto-linea__item">
            <span className="reto-linea__titulo">{h.titulo}</span>
            {comprobado && <span className="reto-linea__fecha">{h.fecha}</span>}
            <span className="reto-linea__botones">
              <button type="button" onClick={() => mover(i, -1)} disabled={i === 0} aria-label={`Subir ${h.titulo}`}>
                ↑
              </button>
              <button
                type="button"
                onClick={() => mover(i, 1)}
                disabled={i === orden.length - 1}
                aria-label={`Bajar ${h.titulo}`}
              >
                ↓
              </button>
            </span>
          </li>
        ))}
      </ol>
      <div className="album__acciones">
        <button type="button" className="boton" onClick={comprobar}>
          Comprobar
        </button>
        <button type="button" className="boton boton--sutil" onClick={onSalir}>
          Volver al álbum
        </button>
      </div>
      {comprobado && (
        <p className={correcto ? "reto__resultado reto__resultado--bien" : "reto__resultado"} role="status">
          {correcto ? "¡Línea correcta!" : "Aún no. Mira las fechas y vuelve a intentarlo."}
        </p>
      )}
    </section>
  );
}
