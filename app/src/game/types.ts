export type Rareza = "comun" | "rara" | "legendaria";
export type LonLat = readonly [number, number];

export interface Lugar {
  readonly id: string;
  readonly nombre: string;
  readonly lat: number;
  readonly lon: number;
  readonly anio: number;
  readonly escena: { readonly titulo: string; readonly texto: string; readonly testigo: string };
  readonly pista: { readonly id: string; readonly texto: string; readonly tipo: "pista" | "clave" };
  readonly lamina: { readonly titulo: string; readonly rareza: Rareza };
  readonly fuentePorInvestigar: string;
}

export interface Ruta {
  readonly desde: string;
  readonly hasta: string;
  readonly jornadas: number;
  readonly via: string;
  readonly puntos: readonly LonLat[]; // from `desde` to `hasta`
}

export interface Afirmacion {
  readonly id: string;
  readonly texto: string;
  readonly correcta: boolean;
  readonly pista?: string; // clue that supports it; must be found to choose it with confidence
}

export interface Capitulo {
  readonly id: string;
  readonly numero: number;
  readonly titulo: string;
  readonly subtitulo: string;
  readonly intro: readonly string[];
  readonly inicio: string;
  readonly parOro: number; // jornadas for a gold medal
  readonly parPlata: number;
  readonly vista: { readonly centro: LonLat; readonly zoom: number };
  readonly lugares: readonly Lugar[];
  readonly rutas: readonly Ruta[];
  readonly deduccion: {
    readonly pregunta: string;
    readonly afirmaciones: readonly Afirmacion[];
    readonly conclusion: string;
  };
}
