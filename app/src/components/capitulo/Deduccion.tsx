// Deducción: pick the statements that explain the mystery; rumours must be left out.
import { useState } from "react";
import type { Capitulo } from "../../game/types";

interface Props {
  readonly capitulo: Capitulo;
  readonly pistas: readonly string[];
  readonly intentos: number;
  readonly onResultado: (correcta: boolean) => void;
  readonly onCerrar: () => void;
}

export default function Deduccion({ capitulo, pistas, intentos, onResultado, onCerrar }: Props) {
  const [elegidas, setElegidas] = useState<ReadonlySet<string>>(new Set());
  const [fallo, setFallo] = useState(false);
  const { afirmaciones, pregunta } = capitulo.deduccion;

  function alternar(id: string) {
    setFallo(false);
    setElegidas((actual) => {
      const nuevo = new Set(actual);
      if (nuevo.has(id)) nuevo.delete(id);
      else nuevo.add(id);
      return nuevo;
    });
  }

  function comprobar() {
    const correcta = afirmaciones.every((a) => a.correcta === elegidas.has(a.id));
    setFallo(!correcta);
    onResultado(correcta);
  }

  const erroresVisibles = fallo && intentos >= 2;

  return (
    <div className="sobre-lamina" role="dialog" aria-modal="true" aria-labelledby="deduccion-titulo">
      <div className="sobre-lamina__hoja deduccion">
        <h2 id="deduccion-titulo">Resolver el misterio</h2>
        <p>{pregunta}</p>
        <ul className="deduccion__lista">
          {afirmaciones.map((a) => {
            const respaldada = a.pista !== undefined && pistas.includes(a.pista);
            const marcada = elegidas.has(a.id);
            const mal = erroresVisibles && a.correcta !== marcada;
            return (
              <li key={a.id}>
                <button
                  type="button"
                  className={`afirmacion${marcada ? " afirmacion--marcada" : ""}${mal ? " afirmacion--mal" : ""}`}
                  aria-pressed={marcada}
                  onClick={() => alternar(a.id)}
                >
                  <span className="afirmacion__casilla" aria-hidden="true">
                    {marcada && (
                      <svg viewBox="0 0 20 20" width="16" height="16">
                        <path d="M3 11 C6 13 7 15 8 17 C11 10 14 6 18 3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                      </svg>
                    )}
                  </span>
                  <span>
                    {a.texto}
                    {respaldada && <span className="afirmacion__respaldo">Hay una pista en tu cuaderno.</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {fallo && (
          <p className="deduccion__resultado" role="status">
            {erroresVisibles
              ? "Las marcadas en rojo no encajan. Un rumor no es lo mismo que una prueba."
              : "Algo no encaja todavía. ¿Cuáles se apoyan en pruebas y cuáles en rumores?"}
          </p>
        )}
        <div className="acciones">
          <button type="button" className="rotulo" onClick={comprobar} disabled={elegidas.size === 0}>
            Presentar mi conclusión
          </button>
          <button type="button" className="rotulo rotulo--sutil" onClick={onCerrar}>
            Volver al mapa
          </button>
        </div>
      </div>
    </div>
  );
}
