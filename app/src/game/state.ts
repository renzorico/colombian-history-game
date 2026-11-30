// Chapter game state: a pure reducer, so rules are testable and progress serializable.
import type { Capitulo, LonLat, Ruta } from "./types";

export type Fase = "intro" | "explorando" | "viajando" | "escena" | "deduccion" | "resuelto";

export interface Estado {
  readonly fase: Fase;
  readonly posicion: string;
  readonly visitados: readonly string[];
  readonly pistas: readonly string[];
  readonly jornadas: number;
  readonly rutasRecorridas: readonly string[];
  readonly destino: string | null; // set while travelling
  readonly intentosDeduccion: number;
}

export type Accion =
  | { readonly tipo: "empezar" }
  | { readonly tipo: "viajar"; readonly hacia: string }
  | { readonly tipo: "llegar" }
  | { readonly tipo: "cerrarEscena" }
  | { readonly tipo: "abrirDeduccion" }
  | { readonly tipo: "cerrarDeduccion" }
  | { readonly tipo: "deducir"; readonly correcta: boolean }
  | { readonly tipo: "reiniciar" };

export function estadoInicial(capitulo: Capitulo): Estado {
  return {
    fase: "intro",
    posicion: capitulo.inicio,
    visitados: [],
    pistas: [],
    jornadas: 0,
    rutasRecorridas: [],
    destino: null,
    intentosDeduccion: 0,
  };
}

export function claveRuta(a: string, b: string): string {
  return [a, b].sort().join("|");
}

export function rutaEntre(capitulo: Capitulo, a: string, b: string): Ruta | undefined {
  return capitulo.rutas.find((r) => (r.desde === a && r.hasta === b) || (r.desde === b && r.hasta === a));
}

/** Route points oriented from `a` to `b`. */
export function puntosDeViaje(ruta: Ruta, a: string): readonly LonLat[] {
  return ruta.desde === a ? ruta.puntos : [...ruta.puntos].reverse();
}

export function vecinos(capitulo: Capitulo, id: string): string[] {
  return capitulo.rutas.flatMap((r) => (r.desde === id ? [r.hasta] : r.hasta === id ? [r.desde] : []));
}

/** Places the player can see: visited ones plus their neighbours (shown as unknown). */
export function lugaresConocidos(capitulo: Capitulo, estado: Estado): Set<string> {
  const conocidos = new Set<string>(estado.visitados);
  conocidos.add(capitulo.inicio);
  for (const id of estado.visitados) for (const v of vecinos(capitulo, id)) conocidos.add(v);
  return conocidos;
}

export function pistasClave(capitulo: Capitulo): string[] {
  return capitulo.lugares.filter((l) => l.pista.tipo === "clave").map((l) => l.pista.id);
}

export function puedeDeducir(capitulo: Capitulo, estado: Estado): boolean {
  return pistasClave(capitulo).every((p) => estado.pistas.includes(p));
}

export function medalla(capitulo: Capitulo, jornadas: number): "oro" | "plata" | "bronce" {
  if (jornadas <= capitulo.parOro) return "oro";
  if (jornadas <= capitulo.parPlata) return "plata";
  return "bronce";
}

function visitar(capitulo: Capitulo, estado: Estado, id: string): Estado {
  const lugar = capitulo.lugares.find((l) => l.id === id);
  if (!lugar || estado.visitados.includes(id)) return { ...estado, posicion: id, fase: "explorando" };
  return {
    ...estado,
    posicion: id,
    visitados: [...estado.visitados, id],
    pistas: [...estado.pistas, lugar.pista.id],
    fase: "escena",
  };
}

export function reducir(capitulo: Capitulo) {
  return (estado: Estado, accion: Accion): Estado => {
    switch (accion.tipo) {
      case "empezar":
        return estado.fase === "intro" ? visitar(capitulo, estado, capitulo.inicio) : estado;
      case "viajar": {
        if (estado.fase !== "explorando") return estado;
        const ruta = rutaEntre(capitulo, estado.posicion, accion.hacia);
        if (!ruta) return estado;
        return {
          ...estado,
          fase: "viajando",
          destino: accion.hacia,
          jornadas: estado.jornadas + ruta.jornadas,
          rutasRecorridas: estado.rutasRecorridas.includes(claveRuta(ruta.desde, ruta.hasta))
            ? estado.rutasRecorridas
            : [...estado.rutasRecorridas, claveRuta(ruta.desde, ruta.hasta)],
        };
      }
      case "llegar":
        return estado.destino ? { ...visitar(capitulo, estado, estado.destino), destino: null } : estado;
      case "cerrarEscena":
        return estado.fase === "escena" ? { ...estado, fase: "explorando" } : estado;
      case "abrirDeduccion":
        return estado.fase === "explorando" && puedeDeducir(capitulo, estado) ? { ...estado, fase: "deduccion" } : estado;
      case "cerrarDeduccion":
        return estado.fase === "deduccion" ? { ...estado, fase: "explorando" } : estado;
      case "deducir":
        return accion.correcta
          ? { ...estado, fase: "resuelto" }
          : { ...estado, intentosDeduccion: estado.intentosDeduccion + 1 };
      case "reiniciar":
        return estadoInicial(capitulo);
    }
  };
}
