// Story engine for "El despertar": plays beats from historia.ts with camera moves, bubbles,
// choices and rewards. Same scene across beats = camera glides; new scene = iris transition.
import { useCallback, useEffect, useMemo, useState } from "react";
import { setSonido, sonar, sonidoActivo } from "../game/sound";
import { ambiente, callarTodo, musicaTemporada } from "./audio";
import Tallado from "./Tallado";
import Creador from "./Creador";
import { Escena } from "./escenas";
import { HISTORIA, MISTERIO, type Paso, type Plano, type Premio } from "./historia";
import Explorador from "./Explorador";
import MapaMomento from "./MapaMomento";
import type { Jugador, Ropa } from "./personaje";

const CLAVE = "expedicion.despertar.v1";
const JUGADOR_INICIAL: Jugador = { nombre: "", trato: "ella", piel: 2, peinado: "rizos", colorPelo: 0 };

interface Partida {
  readonly jugador: Jugador;
  readonly pasoId: string;
  readonly ropa: Ropa;
  readonly pistas: readonly string[];
  readonly premios: readonly Premio[];
}

const NUEVA: Partida = { jugador: JUGADOR_INICIAL, pasoId: HISTORIA[0]?.id ?? "", ropa: "hoy", pistas: [], premios: [] };

function cargar(): Partida | null {
  try {
    const raw = window.localStorage.getItem(CLAVE);
    return raw ? (JSON.parse(raw) as Partida) : null;
  } catch {
    return null;
  }
}

function guardar(p: Partida): void {
  try {
    window.localStorage.setItem(CLAVE, JSON.stringify(p));
  } catch {
    // Storage blocked: the run lasts for this page only.
  }
}

function texto(t: string | ((j: Jugador) => string), j: Jugador): string {
  return typeof t === "function" ? t(j) : t;
}

function siguienteId(paso: Paso): string | undefined {
  if (paso.sig) return paso.sig;
  const i = HISTORIA.findIndex((p) => p.id === paso.id);
  return HISTORIA[i + 1]?.id;
}

export default function Juego() {
  const [partida, setPartida] = useState<Partida | null>(null);
  const [guardada] = useState<Partida | null>(cargar);
  const paso = useMemo(() => HISTORIA.find((p) => p.id === partida?.pasoId), [partida?.pasoId]);

  // The last scene beat stays on screen behind choices, the creator and the map.
  const ultimoPlano = useMemo<Plano | undefined>(() => {
    if (!partida) return undefined;
    const i = HISTORIA.findIndex((p) => p.id === partida.pasoId);
    for (let k = i; k >= 0; k--) {
      const p = HISTORIA[k];
      if (p?.tipo === "plano") return p;
    }
    return HISTORIA.find((p): p is Plano => p.tipo === "plano");
  }, [partida?.pasoId]);

  useEffect(() => {
    if (partida) guardar(partida);
  }, [partida]);

  // Sound follows the place: room tone in the museum, wind outdoors, fire at night, music in Season 1.
  const [sonido, setSonidoUi] = useState(sonidoActivo);
  const escenaActual = paso?.tipo === "explorar" ? paso.escena : paso?.tipo === "mapa" || paso?.tipo === "fin" ? null : ultimoPlano?.escena;
  const temporadaActual = paso?.tipo === "explorar" ? paso.temporada : (ultimoPlano?.temporada ?? 0);
  useEffect(() => {
    if (!partida || !sonido) return;
    ambiente(escenaActual === "museo" ? "museo" : escenaActual === "fogata" ? "fuego" : escenaActual ? "viento" : "silencio");
    musicaTemporada(temporadaActual === 1);
  }, [partida, sonido, escenaActual, temporadaActual]);

  const ir = useCallback((id: string | undefined) => {
    if (!id) return;
    const destino = HISTORIA.find((p) => p.id === id);
    setPartida((actual) => {
      if (!actual || !destino) return actual;
      let { ropa, pistas, premios } = actual;
      if (destino.tipo === "plano") {
        if (destino.ropa) ropa = destino.ropa;
        if (destino.pista && !pistas.includes(destino.pista)) pistas = [...pistas, destino.pista];
        if (destino.premio && !premios.some((p) => p.nombre === destino.premio?.nombre)) premios = [...premios, destino.premio];
      }
      return { ...actual, pasoId: id, ropa, pistas, premios };
    });
    if (destino?.tipo === "plano") {
      if (destino.premio) sonar(destino.premio.tipo === "Lámina legendaria" ? "legendaria" : "rara");
      else if (destino.sfx) sonar("pista", 0.05);
    }
  }, []);

  const anotarPista = useCallback((id: string) => {
    setPartida((a) => (a && !a.pistas.includes(id) ? { ...a, pistas: [...a.pistas, id] } : a));
  }, []);

  const avanzar = useCallback(() => {
    if (paso && paso.tipo === "plano") ir(siguienteId(paso));
  }, [paso, ir]);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (paso?.tipo !== "plano") return;
      if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight") {
        e.preventDefault();
        avanzar();
      }
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [paso, avanzar]);

  if (!partida) {
    return (
      <main className="portada">
        <div className="portada__rayos" aria-hidden="true" />
        <div className="portada__caja">
          <h1 className="portada__logo">Expedición</h1>
          <p className="portada__lema">Despiertas en un lugar sin nombre. Para volver, tendrás que descubrir cómo nació un país.</p>
          <div className="portada__acciones">
            <button type="button" className="boton" onClick={() => setPartida({ ...NUEVA, jugador: guardada?.jugador ?? JUGADOR_INICIAL })}>
              Nueva partida
            </button>
            {guardada && guardada.pasoId !== NUEVA.pasoId && (
              <button type="button" className="boton boton--blanco" onClick={() => setPartida(guardada)}>
                Continuar
              </button>
            )}
          </div>
          <p className="portada__aviso">
            Prototipo: la historia aún no está verificada · <a href="/capitulos">versiones anteriores</a>
          </p>
        </div>
      </main>
    );
  }

  const plano = ultimoPlano;
  const temporada = paso?.tipo === "explorar" ? paso.temporada : (plano?.temporada ?? 0);
  const premioVisible = paso?.tipo === "plano" ? paso.premio : undefined;

  return (
    <div className={`juego temporada-${temporada}`}>
      {paso?.tipo === "explorar" && (
        <Explorador paso={paso} jugador={partida.jugador} ropa={partida.ropa} onPista={anotarPista} onSalir={() => ir(siguienteId(paso))} />
      )}
      {plano && paso?.tipo !== "explorar" && (
        <Escena
          key={plano.escena}
          id={plano.escena}
          camara={plano.camara}
          variante={plano.variante}
          jugador={partida.jugador}
          ropa={partida.ropa}
          gesto={plano.gesto ?? "normal"}
        />
      )}
      {paso?.tipo === "plano" && paso.flash && <div className="flash" key={`flash-${paso.id}`} />}

      <div className="hud" aria-label="Tu progreso">
        <button
          type="button"
          className="hud__chip hud__chip--boton"
          aria-pressed={sonido}
          aria-label={sonido ? "Silenciar" : "Activar sonido"}
          onClick={() => {
            if (sonido) callarTodo();
            setSonido(!sonido);
            setSonidoUi(!sonido);
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 9 H8 L13 5 V19 L8 15 H4 Z" fill="#ffe066" stroke="#1b1418" strokeWidth="2" strokeLinejoin="round" />
            {sonido ? (
              <path d="M16 9 Q18 12 16 15 M18.5 7 Q22 12 18.5 17" fill="none" stroke="#1b1418" strokeWidth="2" strokeLinecap="round" />
            ) : (
              <path d="M16 9 L21 15 M21 9 L16 15" stroke="#1b1418" strokeWidth="2" strokeLinecap="round" />
            )}
          </svg>
        </button>
        <span className="hud__chip" title="Pistas">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10" cy="10" r="6" fill="none" stroke="#1b1418" strokeWidth="2.5" />
            <path d="M14.5 14.5 L20 20" stroke="#1b1418" strokeWidth="3" strokeLinecap="round" />
          </svg>
          {partida.pistas.length}
        </span>
        <span className="hud__chip" title="Láminas y prendas">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="5" y="3" width="14" height="18" rx="2" fill="#ffe066" stroke="#1b1418" strokeWidth="2.5" />
            <path d="M12 8 L14 12 L12 16 L10 12 Z" fill="#1b1418" />
          </svg>
          {partida.premios.length}
        </span>
      </div>

      {paso?.tipo === "plano" && (
        <>
          <div className="globos" key={paso.id}>
            {paso.cartela ? <p className="cartela">{texto(paso.cartela, partida.jugador)}</p> : <span />}
            <span />
            <div className="globo-zona">
              {paso.globo && (
                <p className={`globo${paso.globo.forma === "pensamiento" ? " globo--pensamiento" : ""}${paso.globo.forma === "simbolos" ? " globo--simbolos" : ""}`}>
                  {paso.globo.quien && <span className="globo__quien">{paso.globo.quien}</span>}
                  {texto(paso.globo.texto, partida.jugador)}
                </p>
              )}
            </div>
          </div>
          {paso.sfx && (
            <span className="sfx" key={`sfx-${paso.id}`} style={{ left: "52%", top: "28%" }} aria-hidden="true">
              {paso.sfx}
            </span>
          )}
          {premioVisible && (
            <div className="premio" key={`premio-${paso.id}`} role="status">
              <span className="premio__tipo">{premioVisible.tipo}</span>
              <strong>{premioVisible.nombre}</strong>
            </div>
          )}
          <button type="button" className="avanzar" onClick={avanzar} aria-label="Continuar" />
          <span className="pista-tocar" aria-hidden="true">
            Toca para seguir ▸
          </span>
        </>
      )}

      {paso?.tipo === "eleccion" && (
        <div className="globos">
          <span />
          <span />
          <div className="globo-zona">
            <div className="elecciones" role="group" aria-label={paso.pregunta}>
              <p className="elecciones__pregunta">{paso.pregunta}</p>
              {paso.opciones.map((o, i) => (
                <button
                  key={o.ir}
                  type="button"
                  className="boton eleccion"
                  onClick={() => {
                    sonar("paso", 0.06);
                    ir(o.ir);
                  }}
                >
                  <span className="eleccion__letra">{String.fromCharCode(65 + i)}</span>
                  {texto(o.texto, partida.jugador)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {paso?.tipo === "creador" && (
        <Creador
          inicial={partida.jugador}
          onListo={(jugador) => {
            setPartida((a) => (a ? { ...a, jugador } : a));
            ir(siguienteId(paso));
          }}
        />
      )}

      {paso?.tipo === "tallar" && (
        <Tallado
          onListo={() => {
            sonar("legendaria");
            setPartida((a) =>
              a && !a.premios.some((p) => p.nombre === "Tu primer raspador")
                ? { ...a, premios: [...a.premios, { tipo: "Lámina legendaria", nombre: "Tu primer raspador" }] }
                : a,
            );
            ir(siguienteId(paso));
          }}
        />
      )}

      {paso?.tipo === "mapa" && <MapaMomento onSeguir={() => ir(siguienteId(paso))} />}

      {paso?.tipo === "fin" && (
        <section className="continuara" aria-labelledby="fin-titulo">
          <div className="continuara__caja">
            <h2 id="fin-titulo">Continuará…</h2>
            <p className="continuara__misterio">{MISTERIO}</p>
            <ul className="continuara__lista">
              {partida.premios.map((p) => (
                <li key={p.nombre} className="hud__chip">
                  {p.tipo}: {p.nombre}
                </li>
              ))}
            </ul>
            <button type="button" className="boton" onClick={() => setPartida({ ...NUEVA, jugador: partida.jugador })}>
              Jugar otra vez, otro camino
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
