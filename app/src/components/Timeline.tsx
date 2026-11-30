import type { Era } from "../data/eras";

interface Props {
  readonly eras: readonly Era[];
  readonly eraActiva: number;
  readonly conteo: ReadonlyMap<number, { total: number; coleccionados: number }>;
  readonly onChange: (era: number) => void;
}

export default function Timeline({ eras, eraActiva, conteo, onChange }: Props) {
  const actual = eras.find((e) => e.id === eraActiva);
  return (
    <nav className="linea" aria-label="Línea del tiempo">
      <div className="linea__cabecera">
        <button
          type="button"
          className="linea__paso"
          onClick={() => onChange(Math.max(0, eraActiva - 1))}
          disabled={eraActiva === 0}
          aria-label="Era anterior"
        >
          ‹
        </button>
        <div className="linea__titulo" aria-live="polite">
          <span className="linea__numero">Era {eraActiva}</span>
          <strong>{actual?.nombre}</strong>
          <span className="linea__rango">{actual?.rango}</span>
        </div>
        <button
          type="button"
          className="linea__paso"
          onClick={() => onChange(Math.min(eras.length - 1, eraActiva + 1))}
          disabled={eraActiva === eras.length - 1}
          aria-label="Era siguiente"
        >
          ›
        </button>
      </div>
      <ol className="linea__eras">
        {eras.map((era) => {
          const c = conteo.get(era.id);
          return (
            <li key={era.id}>
              <button
                type="button"
                className={era.id === eraActiva ? "era era--activa" : "era"}
                aria-current={era.id === eraActiva ? "step" : undefined}
                onClick={() => onChange(era.id)}
                title={`${era.nombre} (${era.rango})`}
              >
                <span className="era__nombre">{era.nombre}</span>
                <span className="era__progreso">
                  {c ? `${c.coleccionados}/${c.total}` : "—"}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
