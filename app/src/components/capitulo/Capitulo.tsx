import { useEffect, useReducer, useState } from "react";
import { estadoInicial, puedeDeducir, reducir, type Estado } from "../../game/state";
import type { Capitulo as CapituloData } from "../../game/types";
import { setSonido, sonar, sonidoActivo } from "../../game/sound";
import ChapterMap from "./ChapterMap";
import Deduccion from "./Deduccion";
import Escena from "./Escena";
import Final from "./Final";
import { IconoVolver } from "./Grabados";
import Intro from "./Intro";

const STORAGE_PREFIX = "expedicion.capitulo.";
const ROMANOS = ["0", "i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"];

function cargar(capitulo: CapituloData): Estado {
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + capitulo.id);
    if (!raw) return estadoInicial(capitulo);
    const guardado = JSON.parse(raw) as Estado;
    return guardado.fase === "viajando" ? { ...guardado, fase: "explorando", destino: null } : guardado;
  } catch {
    return estadoInicial(capitulo);
  }
}

function anio(valor: number): string {
  return valor < 0 ? `${-valor + 1} a. C.` : String(valor);
}

export default function Capitulo({ capitulo }: { readonly capitulo: CapituloData }) {
  const [estado, despachar] = useReducer(reducir(capitulo), capitulo, cargar);
  const [sonido, setSonidoUi] = useState(sonidoActivo);
  const [cuadernoAbierto, setCuadernoAbierto] = useState(false);
  const total = capitulo.lugares.length;
  const porcentaje = Math.round((estado.visitados.length / total) * 100);
  const listoParaDeducir = puedeDeducir(capitulo, estado);
  const lugarActual = capitulo.lugares.find((l) => l.id === estado.posicion);

  useEffect(() => {
    if (estado.fase === "viajando") return;
    try {
      window.localStorage.setItem(STORAGE_PREFIX + capitulo.id, JSON.stringify(estado));
    } catch {
      // Storage blocked: progress lasts for this page only.
    }
  }, [estado, capitulo.id]);

  useEffect(() => {
    if (estado.fase !== "escena" || !lugarActual) return;
    const rareza = lugarActual.lamina.rareza;
    sonar(rareza === "legendaria" ? "legendaria" : rareza === "rara" ? "rara" : "pista");
  }, [estado.fase, lugarActual]);

  return (
    <div className="lamina-juego">
      <header className="margen-sup">
        <a className="margen-sup__volver versalitas" href="/">
          <IconoVolver />
          Índice
        </a>
        <div className="margen-sup__titulo">
          <h1>{capitulo.titulo}</h1>
          <p className="versalitas">Comisión del Tiempo · Lámina {ROMANOS[capitulo.numero] ?? capitulo.numero}</p>
        </div>
        <button
          type="button"
          className="margen-sup__sonido versalitas"
          aria-pressed={sonido}
          onClick={() => {
            setSonido(!sonido);
            setSonidoUi(!sonido);
          }}
        >
          Sonido
        </button>
      </header>

      <main className="lamina-juego__marco">
        <ChapterMap
          capitulo={capitulo}
          estado={estado}
          onViajar={(id) => despachar({ tipo: "viajar", hacia: id })}
          onLlegada={() => despachar({ tipo: "llegar" })}
          onPaso={() => sonar("paso", 0.025)}
        />
        <p className="credito">Natural Earth, dominio público</p>

        {estado.fase === "explorando" && !listoParaDeducir && (
          <p className="indicacion" role="status">
            ¿Y ahora hacia dónde? Sigue un trazo a lápiz.
          </p>
        )}
        {estado.fase === "explorando" && listoParaDeducir && (
          <button type="button" className="rotulo rotulo--hallazgo misterio-listo" onClick={() => despachar({ tipo: "abrirDeduccion" })}>
            Resolver el misterio
          </button>
        )}

        {lugarActual && estado.fase !== "intro" && estado.fase !== "viajando" && (
          <p className="leyenda" aria-hidden="true">
            {lugarActual.nombre}
            <span>{anio(lugarActual.anio)}</span>
          </p>
        )}

        {cuadernoAbierto && (
          <aside className="cuaderno" aria-label="Cuaderno de pistas">
            <h2>Cuaderno de pistas</h2>
            <ol>
              {estado.visitados.map((id) => {
                const lugar = capitulo.lugares.find((l) => l.id === id);
                if (!lugar) return null;
                return (
                  <li key={id}>
                    <span className="cuaderno__lugar">{lugar.nombre}</span>
                    <span className={lugar.pista.tipo === "clave" ? "cuaderno__clave" : undefined}>{lugar.pista.texto}</span>
                  </li>
                );
              })}
            </ol>
            <button type="button" className="rotulo rotulo--sutil" onClick={() => setCuadernoAbierto(false)}>
              Cerrar el cuaderno
            </button>
          </aside>
        )}

        {estado.fase === "escena" && lugarActual && (
          <Escena lugar={lugarActual} onSeguir={() => despachar({ tipo: "cerrarEscena" })} />
        )}
      </main>

      <footer className="margen-inf">
        <figure className="escala" aria-label={`Mapa pintado: ${porcentaje}%`}>
          <svg viewBox="0 0 200 14" aria-hidden="true">
            {Array.from({ length: 10 }, (_, i) => (
              <rect
                key={i}
                className="escala__tramo"
                x={i * 20}
                y={i % 2 === 0 ? 2 : 6}
                width="20"
                height="6"
                fill={i < porcentaje / 10 ? (i % 2 === 0 ? "var(--tinta)" : "var(--prusia)") : "var(--papel)"}
                stroke="var(--tinta)"
                strokeWidth="1"
              />
            ))}
          </svg>
          <figcaption>
            Escala de lo pintado · <span className="cifra cifra--cambia" key={`m${porcentaje}`}>{porcentaje}</span> por ciento
          </figcaption>
        </figure>
        <p className="nota-margen">
          <span className="cifra cifra--cambia" key={`j${estado.jornadas}`}>{estado.jornadas}</span> jornadas ·{" "}
          <button type="button" onClick={() => setCuadernoAbierto((v) => !v)} aria-expanded={cuadernoAbierto}>
            <span className="cifra cifra--cambia" key={`p${estado.pistas.length}`}>{estado.pistas.length}</span> de {total} pistas
          </button>
        </p>
      </footer>

      {estado.fase === "intro" && <Intro capitulo={capitulo} onEmpezar={() => despachar({ tipo: "empezar" })} />}
      {estado.fase === "deduccion" && (
        <Deduccion
          capitulo={capitulo}
          pistas={estado.pistas}
          intentos={estado.intentosDeduccion}
          onResultado={(correcta) => {
            sonar(correcta ? "resuelto" : "error");
            despachar({ tipo: "deducir", correcta });
          }}
          onCerrar={() => despachar({ tipo: "cerrarDeduccion" })}
        />
      )}
      {estado.fase === "resuelto" && (
        <Final capitulo={capitulo} estado={estado} onReiniciar={() => despachar({ tipo: "reiniciar" })} />
      )}
    </div>
  );
}
