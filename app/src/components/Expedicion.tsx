import { useMemo, useState } from "react";
import { ERAS } from "../data/eras";
import { HALLAZGOS } from "../data/hallazgos";
import { useProgress } from "../lib/progress";
import Album from "./Album";
import Ficha from "./Ficha";
import MapView from "./MapView";
import Timeline from "./Timeline";

const ERA_INICIAL = 2;

export default function Expedicion() {
  const { progress, marcarVisto, coleccionar, resolverLinea, reiniciar, exportar, importar } = useProgress();
  const [eraActiva, setEraActiva] = useState(ERA_INICIAL);
  const [seleccionado, setSeleccionado] = useState<string | null>(null);
  const [albumAbierto, setAlbumAbierto] = useState(false);

  const conteo = useMemo(() => {
    const porEra = new Map<number, { total: number; coleccionados: number }>();
    for (const h of HALLAZGOS) {
      const actual = porEra.get(h.era) ?? { total: 0, coleccionados: 0 };
      porEra.set(h.era, {
        total: actual.total + 1,
        coleccionados: actual.coleccionados + (progress.coleccion.includes(h.id) ? 1 : 0),
      });
    }
    return porEra;
  }, [progress.coleccion]);

  const hallazgo = HALLAZGOS.find((h) => h.id === seleccionado) ?? null;
  const deEra = HALLAZGOS.filter((h) => h.era === eraActiva);

  function seleccionar(id: string) {
    const elegido = HALLAZGOS.find((h) => h.id === id);
    if (!elegido) return;
    setEraActiva(elegido.era);
    setSeleccionado(id);
    marcarVisto(id);
  }

  return (
    <div className="juego">
      <header className="barra">
        <h1 className="marca">
          Expedición <span className="marca__sub">historia de Colombia</span>
        </h1>
        <p className="prototipo" role="note">
          Prototipo · contenido sin verificar
        </p>
        <button type="button" className="boton boton--album" onClick={() => setAlbumAbierto(true)}>
          Álbum {progress.coleccion.length}/{HALLAZGOS.length}
        </button>
      </header>

      <main className="escena">
        <MapView
          hallazgos={HALLAZGOS}
          eraActiva={eraActiva}
          coleccion={progress.coleccion}
          seleccionado={seleccionado}
          onSelect={seleccionar}
        />

        <aside className={hallazgo ? "lateral lateral--abierto" : "lateral"} aria-live="polite">
          {hallazgo ? (
            <Ficha
              hallazgo={hallazgo}
              coleccionado={progress.coleccion.includes(hallazgo.id)}
              onResuelto={() => coleccionar(hallazgo.id)}
              onCerrar={() => setSeleccionado(null)}
            />
          ) : (
            <div className="cuaderno">
              <h2>Cuaderno de campo</h2>
              <p>
                Elige una era abajo y explora los hallazgos del mapa. Resuelve cada reto para pegar su lámina en el
                álbum.
              </p>
              <ul className="cuaderno__lista">
                {deEra.map((h) => (
                  <li key={h.id}>
                    <button type="button" className="enlace" onClick={() => seleccionar(h.id)}>
                      {progress.coleccion.includes(h.id) ? "✓ " : "○ "}
                      {h.titulo}
                    </button>
                    <span> · {h.fecha}</span>
                  </li>
                ))}
                {deEra.length === 0 && <li>Esta era aún no tiene hallazgos en el prototipo.</li>}
              </ul>
            </div>
          )}
        </aside>
      </main>

      <Timeline
        eras={ERAS}
        eraActiva={eraActiva}
        conteo={conteo}
        onChange={(era) => {
          setEraActiva(era);
          setSeleccionado(null);
        }}
      />

      {albumAbierto && (
        <Album
          eras={ERAS}
          hallazgos={HALLAZGOS}
          coleccion={progress.coleccion}
          lineaResuelta={progress.lineaResuelta}
          onAbrir={(id) => {
            setAlbumAbierto(false);
            seleccionar(id);
          }}
          onLineaResuelta={resolverLinea}
          onExportar={exportar}
          onImportar={importar}
          onReiniciar={reiniciar}
          onCerrar={() => setAlbumAbierto(false)}
        />
      )}
    </div>
  );
}
