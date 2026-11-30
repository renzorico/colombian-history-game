import { useRef, useState } from "react";
import type { Era } from "../data/eras";
import type { Hallazgo } from "../data/hallazgos";
import RetoLinea from "./RetoLinea";

const MIN_LAMINAS_PARA_LINEA = 4;

interface Props {
  readonly eras: readonly Era[];
  readonly hallazgos: readonly Hallazgo[];
  readonly coleccion: readonly string[];
  readonly lineaResuelta: boolean;
  readonly onAbrir: (id: string) => void;
  readonly onLineaResuelta: () => void;
  readonly onExportar: () => void;
  readonly onImportar: (file: File) => Promise<void>;
  readonly onReiniciar: () => void;
  readonly onCerrar: () => void;
}

export default function Album(props: Props) {
  const [jugandoLinea, setJugandoLinea] = useState(false);
  const [errorImport, setErrorImport] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const coleccionados = props.hallazgos.filter((h) => props.coleccion.includes(h.id));

  async function importar(file: File | undefined) {
    if (!file) return;
    try {
      await props.onImportar(file);
      setErrorImport(null);
    } catch (error) {
      setErrorImport(error instanceof Error ? error.message : "No se pudo importar");
    }
  }

  return (
    <div className="album" role="dialog" aria-modal="true" aria-labelledby="album-titulo">
      <div className="album__panel">
        <header className="album__cabecera">
          <h2 id="album-titulo">
            Álbum <span>{props.coleccion.length}/{props.hallazgos.length} láminas</span>
          </h2>
          <button type="button" className="ficha__cerrar" onClick={props.onCerrar} aria-label="Cerrar álbum">
            ×
          </button>
        </header>

        {jugandoLinea ? (
          <RetoLinea
            hallazgos={coleccionados}
            onResuelto={props.onLineaResuelta}
            onSalir={() => setJugandoLinea(false)}
          />
        ) : (
          <>
            <div className="album__acciones">
              <button
                type="button"
                className="boton"
                disabled={coleccionados.length < MIN_LAMINAS_PARA_LINEA}
                onClick={() => setJugandoLinea(true)}
              >
                Reto línea del tiempo {props.lineaResuelta ? "✓" : ""}
              </button>
              {coleccionados.length < MIN_LAMINAS_PARA_LINEA && (
                <span className="album__pista">Consigue {MIN_LAMINAS_PARA_LINEA} láminas para desbloquearlo.</span>
              )}
            </div>

            {props.eras.map((era) => {
              const deEra = props.hallazgos.filter((h) => h.era === era.id);
              if (deEra.length === 0) return null;
              return (
                <section key={era.id} className="album__era">
                  <h3>
                    {era.nombre} <span>{era.rango}</span>
                  </h3>
                  <ul className="album__laminas">
                    {deEra.map((h) => {
                      const tiene = props.coleccion.includes(h.id);
                      return (
                        <li key={h.id}>
                          <button
                            type="button"
                            className={tiene ? "lamina" : "lamina lamina--vacia"}
                            onClick={() => props.onAbrir(h.id)}
                          >
                            <span className="lamina__fecha">{h.fecha}</span>
                            <span className="lamina__titulo">{tiene ? h.titulo : "¿?"}</span>
                            <span className="lamina__lugar">{h.lugar}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })}

            <footer className="album__pie">
              <button type="button" className="boton boton--sutil" onClick={props.onExportar}>
                Guardar progreso en archivo
              </button>
              <button type="button" className="boton boton--sutil" onClick={() => fileInput.current?.click()}>
                Cargar progreso
              </button>
              <input
                ref={fileInput}
                type="file"
                accept="application/json"
                hidden
                onChange={(event) => void importar(event.target.files?.[0])}
              />
              <button
                type="button"
                className="boton boton--sutil"
                onClick={() => {
                  if (window.confirm("¿Borrar todo tu progreso en este navegador?")) props.onReiniciar();
                }}
              >
                Empezar de cero
              </button>
              {errorImport && <p role="alert">{errorImport}</p>}
            </footer>
          </>
        )}
      </div>
    </div>
  );
}
