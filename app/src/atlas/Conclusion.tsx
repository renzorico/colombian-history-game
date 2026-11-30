// Present a conclusion: pick the statements the evidence supports, leave out the ones it doesn't.
import { useState } from "react";
import { INVESTIGACION, SITIOS } from "./datos";

interface Props {
  readonly evidencias: readonly string[];
  readonly onResuelto: () => void;
  readonly onCerrar: () => void;
}

export default function Conclusion({ evidencias, onResuelto, onCerrar }: Props) {
  const [elegidas, setElegidas] = useState<ReadonlySet<string>>(new Set());
  const [intentos, setIntentos] = useState(0);
  const [fallo, setFallo] = useState(false);
  const mostrarErrores = fallo && intentos >= 2;
  const titulos = new Map(SITIOS.map((s) => [s.evidencia.id, s.evidencia.titulo]));

  function alternar(id: string) {
    setFallo(false);
    setElegidas((a) => {
      const n = new Set(a);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }

  function presentar() {
    const ok = INVESTIGACION.afirmaciones.every((a) => a.correcta === elegidas.has(a.id));
    if (ok) {
      onResuelto();
      return;
    }
    setIntentos((n) => n + 1);
    setFallo(true);
  }

  return (
    <div className="velo" role="dialog" aria-modal="true" aria-labelledby="conclusion-titulo">
      <section className="conclusion">
        <h2 id="conclusion-titulo">Tu conclusión</h2>
        <p>{INVESTIGACION.pregunta} Marca solo lo que las pruebas permiten afirmar.</p>
        <ul className="conclusion__lista">
          {INVESTIGACION.afirmaciones.map((a) => {
            const marcada = elegidas.has(a.id);
            const mal = mostrarErrores && a.correcta !== marcada;
            const apoyo = a.apoyo && evidencias.includes(a.apoyo) ? titulos.get(a.apoyo) : undefined;
            return (
              <li key={a.id}>
                <button
                  type="button"
                  className={`afirmacion${marcada ? " afirmacion--marcada" : ""}${mal ? " afirmacion--mal" : ""}`}
                  aria-pressed={marcada}
                  onClick={() => alternar(a.id)}
                >
                  <span className="afirmacion__casilla" aria-hidden="true" />
                  <span>
                    {a.texto}
                    {apoyo && <span className="afirmacion__apoyo">Relacionada con: {apoyo}</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {fallo && (
          <p className="conclusion__aviso" role="status">
            {mostrarErrores
              ? "Las marcadas en rojo no encajan con las pruebas."
              : "Algo no encaja. Ojo con las afirmaciones absolutas: ¿qué dicen los expedientes sobre los debates?"}
          </p>
        )}
        <div className="conclusion__acciones">
          <button type="button" className="accion accion--principal" onClick={presentar} disabled={elegidas.size === 0}>
            Presentar
          </button>
          <button type="button" className="accion" onClick={onCerrar}>
            Seguir investigando
          </button>
        </div>
      </section>
    </div>
  );
}
