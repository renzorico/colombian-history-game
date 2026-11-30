import { useState } from "react";
import { COLORES_PELO, PEINADOS, PIELES, Personaje, type Jugador, type Trato } from "./personaje";

const NOMBRE_MAX = 16;

export default function Creador({ inicial, onListo }: { readonly inicial: Jugador; readonly onListo: (j: Jugador) => void }) {
  const [j, setJ] = useState<Jugador>(inicial);
  const [error, setError] = useState<string | null>(null);
  const cambiar = (parcial: Partial<Jugador>) => setJ((actual) => ({ ...actual, ...parcial }));

  function listo() {
    if (!j.nombre.trim()) {
      setError("Escribe un nombre para tu personaje.");
      return;
    }
    onListo({ ...j, nombre: j.nombre.trim() });
  }

  return (
    <section className="creador" aria-labelledby="creador-titulo">
      <h2 id="creador-titulo" className="creador__titulo">
        ¿Quién eres?
      </h2>
      <div className="creador__cuerpo">
        <div className="creador__retrato">
          <svg viewBox="0 0 120 200" aria-label="Vista previa de tu personaje" role="img">
            <rect width="120" height="200" fill="#ffe7b0" />
            <Personaje jugador={j} x={60} y={198} escala={0.98} gesto="sonrisa" />
          </svg>
        </div>

        <label className="opcion-grupo">
          <span>Nombre</span>
          <input
            className="creador__nombre"
            value={j.nombre}
            maxLength={NOMBRE_MAX}
            placeholder="Sofía, Andrés, Yuli…"
            onChange={(e) => {
              setError(null);
              cambiar({ nombre: e.target.value });
            }}
          />
          {error && (
            <p className="creador__error" role="alert">
              {error}
            </p>
          )}
        </label>

        <div className="opcion-grupo" role="group" aria-label="Cómo te nombra el juego">
          <span>El juego te llama</span>
          <div className="opcion-fila">
            {(["el", "ella"] as Trato[]).map((t) => (
              <button key={t} type="button" className="ficha-texto" aria-pressed={j.trato === t} onClick={() => cambiar({ trato: t })}>
                {t === "el" ? "Él · despierto" : "Ella · despierta"}
              </button>
            ))}
          </div>
        </div>

        <div className="opcion-grupo" role="group" aria-label="Color de piel">
          <span>Piel</span>
          <div className="opcion-fila">
            {PIELES.map((color, i) => (
              <button key={color} type="button" className="muestra" style={{ background: color }} aria-pressed={j.piel === i} aria-label={`Tono de piel ${i + 1}`} onClick={() => cambiar({ piel: i })} />
            ))}
          </div>
        </div>

        <div className="opcion-grupo" role="group" aria-label="Peinado">
          <span>Pelo</span>
          <div className="opcion-fila">
            {PEINADOS.map((p) => (
              <button key={p.id} type="button" className="ficha-texto" aria-pressed={j.peinado === p.id} onClick={() => cambiar({ peinado: p.id })}>
                {p.nombre}
              </button>
            ))}
          </div>
        </div>

        <div className="opcion-grupo" role="group" aria-label="Color de pelo">
          <span>Color de pelo</span>
          <div className="opcion-fila">
            {COLORES_PELO.map((color, i) => (
              <button key={color} type="button" className="muestra" style={{ background: color }} aria-pressed={j.colorPelo === i} aria-label={`Color de pelo ${i + 1}`} onClick={() => cambiar({ colorPelo: i })} />
            ))}
          </div>
        </div>
      </div>
      <div className="creador__pie">
        <button type="button" className="boton" onClick={listo}>
          ¡Listo!
        </button>
      </div>
    </section>
  );
}
