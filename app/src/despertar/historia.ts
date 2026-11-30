// "El despertar" (Season 1, chapter 1) as data: beats the engine plays one by one.
// PROTOTYPE STORY: drafted from general knowledge, NOT verified. Facts to research before
// release: human presence on the Sabana de Bogotá >12,000 years ago (El Abra, Tibitó,
// Tequendama), megafauna (mastodons) and páramo vegetation at the time, clothing and tools.
import type { Camara, EscenaId } from "./escenas";
import { g, type Gesto, type Jugador, type Ropa } from "./personaje";

type Texto = string | ((j: Jugador) => string);

export interface Globo {
  readonly quien?: string;
  readonly texto: Texto;
  readonly forma?: "habla" | "pensamiento" | "simbolos";
}

export interface Premio {
  readonly tipo: "Nueva prenda" | "Pista" | "Lámina legendaria" | "Misterio";
  readonly nombre: string;
}

interface Base {
  readonly id: string;
  readonly sig?: string; // next beat id; default is the next beat in the list
}

export interface Plano extends Base {
  readonly tipo: "plano";
  readonly escena: EscenaId;
  readonly variante?: string;
  readonly camara: Camara;
  readonly temporada: 0 | 1;
  readonly cartela?: Texto;
  readonly globo?: Globo;
  readonly sfx?: string;
  readonly flash?: boolean;
  readonly ropa?: Ropa;
  readonly gesto?: Gesto;
  readonly premio?: Premio;
  readonly pista?: string;
}

export interface Eleccion extends Base {
  readonly tipo: "eleccion";
  readonly pregunta: string;
  readonly opciones: readonly { readonly texto: Texto; readonly ir: string }[];
}

// ───── Exploration: point-and-walk scenes between story beats ─────

export interface NodoDialogo {
  readonly quien: string;
  readonly texto: string;
  readonly forma?: "habla" | "pensamiento" | "simbolos";
  readonly opciones?: readonly { readonly texto: string; readonly ir: string }[];
  readonly pista?: string; // granted when this node is shown
}

export interface DetalleObjeto {
  readonly x: number;
  readonly y: number;
  readonly titulo: string;
  readonly texto: string;
}

export interface PuntoInteres {
  readonly id: string;
  readonly nombre: string;
  readonly x: number;
  readonly y: number;
  readonly tipo: "persona" | "objeto";
  readonly dialogo?: { readonly inicio: string; readonly nodos: Readonly<Record<string, NodoDialogo>> };
  readonly objeto?: {
    readonly dibujo: "raspador" | "piel";
    readonly titulo: string;
    readonly texto: string;
    readonly detalles: readonly DetalleObjeto[];
    readonly fuentePorInvestigar: string;
  };
}

export interface Exploracion extends Base {
  readonly tipo: "explorar";
  readonly escena: EscenaId;
  readonly variante?: string;
  readonly temporada: 0 | 1;
  readonly objetivo: string;
  readonly inicio: { readonly x: number; readonly y: number };
  readonly suelo: { readonly xMin: number; readonly xMax: number; readonly yMin: number; readonly yMax: number };
  readonly puntos: readonly PuntoInteres[];
  readonly requiere: readonly string[]; // point ids to visit before the exit opens
  readonly salida: { readonly x: number; readonly y: number; readonly texto: string };
}

export interface Especial extends Base {
  readonly tipo: "creador" | "mapa" | "fin" | "tallar";
}

export type Paso = Plano | Eleccion | Especial | Exploracion;

const CENTRO_X = 800;
const CENTRO_Y = 450;
/** Frame a point of the 1600x900 scene at a zoom: it lands at the centre of any screen shape. */
export function foco(x: number, y: number, zoom = 1, profundidad = 1): Camara {
  // A layer at depth d moves cx*d and scales 1+(zoom-1)*d, so framing a point on that layer
  // needs the pan divided by d (background subjects like the mastodons sit at d = 0.45).
  const factor = (1 + (zoom - 1) * profundidad) / profundidad;
  return { x: (x - CENTRO_X) * factor, y: (y - CENTRO_Y) * factor, zoom };
}
const LEJOS: Camara = foco(800, 480, 1);

export const MISTERIO = "¿Quiénes llegaron primero a esta tierra, y cómo llegaron hasta aquí?";

export const HISTORIA: readonly Paso[] = [
  { id: "m1", tipo: "plano", temporada: 0, escena: "museo", camara: LEJOS, cartela: "Bogotá, hoy. Sala de los primeros pobladores." },
  { id: "m2", tipo: "plano", temporada: 0, escena: "museo", camara: foco(1300, 640, 1.2), globo: { quien: "Guía", texto: "Estas piedras talladas tienen más de doce mil años. Las hizo gente que vivió aquí mismo… cuando aquí no había nada." } },
  { id: "creador", tipo: "creador" },
  { id: "m3", tipo: "plano", temporada: 0, escena: "museo", camara: foco(660, 680, 1.3), globo: { texto: (j) => `¿Doce mil años? No ${g(j, "estoy seguro", "estoy segura")} de poder imaginar ni doce.`, forma: "pensamiento" } },
  { id: "m4", tipo: "plano", temporada: 0, escena: "museo", variante: "brilla", camara: foco(990, 360, 1.5), cartela: "La vitrina está entreabierta. Y una de las piedras… ¿brilla?" },
  {
    id: "e1",
    tipo: "eleccion",
    pregunta: "¿Qué haces?",
    opciones: [
      { texto: "Tocar la piedra, solo un segundo", ir: "salto" },
      { texto: "Llamar al guía", ir: "m5" },
    ],
  },
  { id: "m5", tipo: "plano", temporada: 0, escena: "museo", variante: "brilla", camara: foco(1260, 640, 1.2), globo: { quien: "Tú", texto: "¡Oiga! La piedra está… —el guía se voltea, pero la luz ya te alcanzó." }, sig: "salto" },
  { id: "salto", tipo: "plano", temporada: 0, escena: "museo", variante: "brilla", camara: foco(990, 380, 2.4), sfx: "¡FLASH!", flash: true },

  { id: "d1", tipo: "plano", temporada: 1, escena: "llanura", variante: "tumbado", camara: foco(520, 800, 1.6), gesto: "sorpresa", cartela: "Frío. Mucho frío." },
  { id: "d2", tipo: "plano", temporada: 1, escena: "llanura", variante: "tumbado", camara: foco(560, 780, 1.4), globo: { texto: "¿Dónde estoy? No hay carreteras. No hay cables. No hay ni un solo carro.", forma: "pensamiento" } },
  { id: "d3", tipo: "plano", temporada: 1, escena: "llanura", camara: LEJOS, gesto: "sorpresa", cartela: "La misma sabana del museo. Pero sin ciudad. Sin nombre. Sin mapa." },
  { id: "d4", tipo: "plano", temporada: 1, escena: "llanura", camara: foco(1280, 540, 1.6, 0.45), globo: { quien: "Tú", texto: "¿Eso es… un elefante?" }, sfx: "¡BRAAM!" },
  { id: "d5", tipo: "plano", temporada: 1, escena: "llanura", camara: foco(1380, 560, 1.4, 0.45), cartela: "Casi. Un mastodonte. Y no es el único que está mirando." },
  {
    id: "e2",
    tipo: "eleccion",
    pregunta: "Te tiemblan las piernas. ¿Qué haces?",
    opciones: [
      { texto: "Acercarte despacio para verlo mejor", ir: "a1" },
      { texto: "Buscar refugio en las rocas", ir: "b1" },
      { texto: "Seguir la columna de humo a lo lejos", ir: "c1" },
    ],
  },
  { id: "a1", tipo: "plano", temporada: 1, escena: "llanura", camara: foco(1260, 560, 1.2, 0.45), cartela: "Das tres pasos. El mastodonte levanta la trompa. Das seis pasos hacia atrás.", sfx: "¡PRRRUU!" },
  { id: "a2", tipo: "plano", temporada: 1, escena: "llanura", camara: foco(760, 680, 1.2), gesto: "sorpresa", cartela: "Desde una loma, alguien te observa. No es un animal.", sig: "k1" },
  { id: "b1", tipo: "plano", temporada: 1, escena: "refugio", camara: LEJOS, cartela: "Bajo una roca enorme, el viento por fin se calla." },
  { id: "b2", tipo: "plano", temporada: 1, escena: "refugio", camara: foco(980, 770, 1.6), globo: { texto: "Cenizas tibias. Y piedras partidas… iguales a las del museo.", forma: "pensamiento" }, premio: { tipo: "Pista", nombre: "Fogón y lascas" }, pista: "fogon" },
  { id: "b3", tipo: "plano", temporada: 1, escena: "refugio", camara: foco(600, 700, 1.1), cartela: "Alguien estuvo aquí hace muy poco. Sigues las huellas.", sig: "k1" },
  { id: "c1", tipo: "plano", temporada: 1, escena: "llanura", camara: foco(320, 480, 1.2), cartela: "El humo sube recto en el aire quieto. Donde hay humo, hay fuego. Donde hay fuego…", sig: "k1" },

  { id: "k1", tipo: "plano", temporada: 1, escena: "campamento", camara: LEJOS, cartela: "…hay gente." },
  { id: "k2", tipo: "plano", temporada: 1, escena: "campamento", camara: foco(1430, 740, 1.5), globo: { quien: "Niño", texto: "◐ ✋ ?! ◑", forma: "simbolos" }, sfx: "¡!" },
  { id: "k3", tipo: "plano", temporada: 1, escena: "campamento", camara: foco(520, 700, 1.4), gesto: "sorpresa", globo: { texto: (j) => `No entiendo ni una palabra. Y ${g(j, "estoy vestido", "estoy vestida")} como de otro planeta.`, forma: "pensamiento" } },
  {
    id: "e3",
    tipo: "eleccion",
    pregunta: "Nadie habla tu idioma. ¿Cómo te presentas?",
    opciones: [
      { texto: "Mostrar las manos vacías y sentarte", ir: "p1" },
      { texto: "Ofrecer tu chaqueta roja", ir: "p2" },
      { texto: "Quedarte muy quieto y esperar", ir: "p3" },
    ],
  },
  { id: "p1", tipo: "plano", temporada: 1, escena: "campamento", variante: "acogida", camara: foco(1000, 680, 1.25), cartela: "Te sientas. La mujer mayor se sienta también. Eso, en cualquier idioma, es un buen comienzo.", sig: "k4" },
  { id: "p2", tipo: "plano", temporada: 1, escena: "campamento", variante: "acogida", camara: foco(1300, 700, 1.25), cartela: "El niño toca la tela roja como si fuera magia. Nunca ha visto ese color en una prenda.", sig: "k4" },
  { id: "p3", tipo: "plano", temporada: 1, escena: "campamento", variante: "acogida", camara: foco(1100, 680, 1.15), cartela: "Esperas. Ellos también esperan. Al final, alguien se ríe… y todo el mundo respira.", sig: "k4" },
  { id: "k4", tipo: "plano", temporada: 1, escena: "campamento", variante: "acogida", camara: foco(560, 690, 1.2), ropa: "t1", gesto: "sonrisa", cartela: "Te dan un manto de piel. Huele a humo. Abriga como ninguna chaqueta.", premio: { tipo: "Nueva prenda", nombre: "Manto de piel" } },

  {
    id: "x1",
    tipo: "explorar",
    escena: "campamento",
    variante: "acogida",
    temporada: 1,
    objetivo: "Explora el campamento. Toca el suelo para caminar.",
    inicio: { x: 560, y: 880 },
    suelo: { xMin: 140, xMax: 1560, yMin: 740, yMax: 900 },
    requiere: ["anciana", "raspador"],
    salida: { x: 1500, y: 820, texto: "Volver al fuego" },
    puntos: [
      {
        id: "anciana",
        nombre: "La mujer mayor",
        tipo: "persona",
        x: 1000,
        y: 880,
        dialogo: {
          inicio: "hola",
          nodos: {
            hola: {
              quien: "La mujer mayor",
              forma: "simbolos",
              texto: "◐ ✋ ◑",
              opciones: [
                { texto: "Señalar las montañas lejanas", ir: "montanas" },
                { texto: "Señalar el fuego", ir: "fuego" },
                { texto: "Señalarte a ti, y luego al cielo", ir: "cielo" },
              ],
            },
            montanas: {
              quien: "La mujer mayor",
              texto: "Toma un palo y traza en la tierra una línea larguísima. Al final, dibuja un círculo: este lugar. Luego cuenta con los dedos, una y otra vez, como si fueran muchas vidas.",
              pista: "lejos",
              opciones: [{ texto: "¿Vinieron de lejos, poco a poco? (No puedes estar seguro.)", ir: "fin" }],
            },
            fuego: {
              quien: "La mujer mayor",
              texto: "Aparta la ceniza y te muestra brasas guardadas bajo tierra. El fuego no se enciende cada vez: se cuida.",
              opciones: [
                { texto: "Preguntar por las montañas", ir: "montanas" },
                { texto: "Despedirte", ir: "fin" },
              ],
            },
            cielo: {
              quien: "La mujer mayor",
              texto: "Te mira largo rato. Luego se ríe, te toca el hombro y señala tu manto nuevo. Hay preguntas que no caben en un gesto.",
              opciones: [{ texto: "Preguntar por las montañas", ir: "montanas" }],
            },
            fin: { quien: "Tú", forma: "pensamiento", texto: "Sin una palabra en común, ya sé más que esta mañana. Y también sé lo que no sé." },
          },
        },
      },
      {
        id: "raspador",
        nombre: "Piedras sobre una piel",
        tipo: "objeto",
        x: 760,
        y: 800,
        objeto: {
          dibujo: "raspador",
          titulo: "Raspador de piedra",
          texto: "Una lasca de piedra trabajada para raspar pieles y madera. Toca los detalles que un arqueólogo buscaría.",
          fuentePorInvestigar: "Excavaciones en los abrigos rocosos de El Abra y Tequendama (Correal, van der Hammen); ICANH",
          detalles: [
            { x: 250, y: 120, titulo: "Filo retocado", texto: "Pequeños golpes a lo largo del borde para afilarlo y darle forma. Es intencional: alguien lo hizo así." },
            { x: 150, y: 220, titulo: "Bulbo de percusión", texto: "La curva donde la piedra recibió el golpe que la separó del núcleo. Muestra cómo se fabricó." },
            { x: 330, y: 230, titulo: "Huellas de uso", texto: "Un brillo y un desgaste muy finos en el filo. Con microscopio revelan si se usó en piel, madera o hueso." },
          ],
        },
      },
      {
        id: "piel",
        nombre: "Piel estirada",
        tipo: "objeto",
        x: 1240,
        y: 760,
        objeto: {
          dibujo: "piel",
          titulo: "Piel estirada en un marco",
          texto: "Una piel tensada con estacas, a medio raspar. Opcional: los curiosos encuentran más.",
          fuentePorInvestigar: "Estudios de huellas de uso en herramientas líticas de la Sabana de Bogotá",
          detalles: [
            { x: 120, y: 90, titulo: "Agujeros de estaca", texto: "La piel se tensa clavándola al suelo o a un marco mientras se trabaja." },
            { x: 260, y: 200, titulo: "Marcas de raspado", texto: "Líneas paralelas: el mismo gesto que el raspador repite cientos de veces." },
          ],
        },
      },
    ],
  },
  { id: "f1", tipo: "plano", temporada: 1, escena: "fogata", camara: LEJOS, ropa: "t1", cartela: "Esa noche, junto al fuego." },
  { id: "f2", tipo: "plano", temporada: 1, escena: "fogata", camara: foco(1160, 760, 1.7), ropa: "t1", sfx: "¡CLAC!", cartela: "Ella golpea una piedra contra otra. Saltan lascas. En sus manos aparece una herramienta." },
  { id: "f3", tipo: "plano", temporada: 1, escena: "fogata", camara: foco(1160, 820, 1.9), ropa: "t1", gesto: "sorpresa", globo: { texto: "Es la misma piedra. La de la vitrina. La estoy viendo nacer.", forma: "pensamiento" }, premio: { tipo: "Lámina legendaria", nombre: "La herramienta de piedra" }, pista: "herramienta" },
  { id: "t1", tipo: "tallar" },
  { id: "f4", tipo: "plano", temporada: 1, escena: "fogata", camara: foco(620, 700, 1.4), ropa: "t1", globo: { texto: "Pero entonces… ¿quiénes son? ¿De dónde vinieron? ¿Cómo llegaron hasta aquí, sin caminos, sin mapas?", forma: "pensamiento" }, premio: { tipo: "Misterio", nombre: "¿Quiénes llegaron primero?" } },
  { id: "mapa", tipo: "mapa" },
  { id: "fin", tipo: "fin" },
];
