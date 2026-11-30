// Atlas data for Season 1, investigation 1. PROTOTYPE CONTENT: drafted from general knowledge,
// NOT verified. Every dossier must be rebuilt from pipeline claims (content/claims/) before
// release. Dates are given as ranges with their uncertainty; `fuentePorInvestigar` is where to
// look, not a citation.

export interface Temporada {
  readonly id: number;
  readonly nombre: string;
  readonly rango: string;
}

export const TEMPORADAS: readonly Temporada[] = [
  { id: 1, nombre: "Tierra sin nombre", rango: "+12.000 años – 1499" },
  { id: 2, nombre: "El encuentro", rango: "1499 – 1550" },
  { id: 3, nombre: "Nuevo Reino", rango: "1550 – 1810" },
  { id: 4, nombre: "Independencias", rango: "1810 – 1831" },
  { id: 5, nombre: "Repúblicas", rango: "1831 – 1903" },
  { id: 6, nombre: "Siglo XX", rango: "1903 – 1991" },
  { id: 7, nombre: "Hoy", rango: "1991 – hoy" },
];

export interface Evidencia {
  readonly id: string;
  readonly titulo: string;
  readonly resumen: string;
}

export interface Sitio {
  readonly id: string;
  readonly nombre: string;
  readonly region: string;
  readonly lon: number;
  readonly lat: number;
  readonly fecha: string;
  readonly hallazgo: string;
  readonly comoSeFecha: string;
  readonly debate: string;
  readonly evidencia: Evidencia;
  readonly fuentePorInvestigar: string;
  readonly camara: { readonly zoom: number; readonly pitch: number; readonly bearing: number };
}

export const SITIOS: readonly Sitio[] = [
  {
    id: "el-abra",
    nombre: "El Abra",
    region: "Sabana de Bogotá",
    lon: -73.96,
    lat: 5.02,
    fecha: "hace unos 12.000–12.500 años (fechas antiguas, en revisión)",
    hallazgo:
      "Abrigos rocosos al pie de un farallón, con herramientas de piedra muy sencillas: lascas usadas para cortar y raspar. Es uno de los conjuntos más antiguos estudiados en el norte de Suramérica.",
    comoSeFecha: "Radiocarbono sobre carbón de los niveles donde aparecen las herramientas, excavados en los años sesenta y setenta.",
    debate: "Algunas fechas antiguas se han cuestionado por la forma en que se tomaron las muestras; nuevas excavaciones buscan confirmarlas.",
    evidencia: { id: "herramientas", titulo: "Herramientas de hace más de 12.000 años", resumen: "Gente que tallaba piedra vivía ya en la Sabana a finales de la última glaciación." },
    fuentePorInvestigar: "Correal, van der Hammen y Hurt (excavaciones de El Abra); revisiones recientes en revistas de arqueología; ICANH",
    camara: { zoom: 10.2, pitch: 68, bearing: -25 },
  },
  {
    id: "tibito",
    nombre: "Tibitó",
    region: "Sabana de Bogotá",
    lon: -73.9,
    lat: 4.94,
    fecha: "hace unos 11.700 años",
    hallazgo:
      "Herramientas de piedra junto a huesos de animales hoy extintos, como mastodontes y caballos americanos. Muchos huesos estaban partidos, como si los hubieran aprovechado.",
    comoSeFecha: "Radiocarbono sobre hueso, asociado a la capa con las herramientas.",
    debate: "Cuánto dependían de la caza de grandes animales frente a la recolección de plantas y la caza menor.",
    evidencia: { id: "megafauna", titulo: "Convivieron con la megafauna", resumen: "Los primeros pobladores aprovecharon animales que hoy ya no existen." },
    fuentePorInvestigar: "Correal (Tibitó); estudios sobre extinción de megafauna en los Andes del norte",
    camara: { zoom: 10.6, pitch: 62, bearing: 30 },
  },
  {
    id: "tequendama",
    nombre: "Tequendama",
    region: "Borde de la Sabana",
    lon: -74.3,
    lat: 4.57,
    fecha: "ocupación desde hace unos 11.000 años, durante milenios",
    hallazgo:
      "Un abrigo rocoso usado una y otra vez durante miles de años: herramientas, fogones, restos de venados y roedores, y enterramientos humanos.",
    comoSeFecha: "Una secuencia de capas con muchas fechas de radiocarbono: permite ver cómo cambió la vida en el tiempo.",
    debate: "Qué peso tenían las plantas en la dieta: se conservan peor que los huesos y suelen subestimarse.",
    evidencia: { id: "ocupacion", titulo: "Una vida variada y duradera", resumen: "No solo cazadores de grandes presas: dieta amplia y lugares habitados durante milenios." },
    fuentePorInvestigar: "Correal y van der Hammen (Tequendama); estudios de restos humanos y dieta",
    camara: { zoom: 10.4, pitch: 66, bearing: 150 },
  },
  {
    id: "lindosa",
    nombre: "Serranía de La Lindosa",
    region: "Guaviare, borde amazónico",
    lon: -72.75,
    lat: 2.45,
    fecha: "las pinturas más antiguas, posiblemente hace más de 12.000 años (en debate)",
    hallazgo:
      "Miles de pinturas rupestres en rojo en paredes de roca: personas, plantas, figuras geométricas y animales, algunos parecidos a especies extintas.",
    comoSeFecha: "Fechas de radiocarbono en los depósitos al pie de las paredes pintadas; fechar la pintura misma es mucho más difícil.",
    debate: "Si algunos animales pintados son realmente especies extintas, y si las pinturas tienen la misma edad que los depósitos.",
    evidencia: { id: "arte", titulo: "Arte en el borde de la Amazonía", resumen: "Hubo gente temprana también lejos de los Andes, en la transición a la selva. Su antigüedad exacta se discute." },
    fuentePorInvestigar: "Proyecto LastJourney (Morcote-Ríos et al.); debates publicados sobre la datación",
    camara: { zoom: 10, pitch: 70, bearing: -60 },
  },
];

export interface Afirmacion {
  readonly id: string;
  readonly texto: string;
  readonly correcta: boolean;
  readonly apoyo?: string; // evidence id that supports or bears on it
}

export const INVESTIGACION = {
  id: "primeros",
  temporada: 1,
  pregunta: "¿Quiénes llegaron primero a esta tierra, y cómo llegaron?",
  intro: [
    "Hace más de doce mil años no había fronteras, ni nombres en los mapas. Las montañas, los ríos y las costas sí estaban.",
    "Hay pistas repartidas por el territorio. Algunas están bien fechadas; otras, en discusión.",
    "Sigue las señales, abre los expedientes y decide qué puedes afirmar.",
  ],
  minimoEvidencias: 3,
  afirmaciones: [
    { id: "a1", texto: "Había grupos humanos en la Sabana de Bogotá hace más de 12.000 años.", correcta: true, apoyo: "herramientas" },
    { id: "a2", texto: "Convivieron con animales hoy extintos, como los mastodontes.", correcta: true, apoyo: "megafauna" },
    { id: "a3", texto: "Vivían de una dieta variada, no solo de grandes presas.", correcta: true, apoyo: "ocupacion" },
    { id: "a4", texto: "Llegaron desde el norte, a lo largo de muchas generaciones; las rutas exactas siguen en debate.", correcta: true },
    { id: "f1", texto: "Llegaron todos a la vez, en un solo viaje.", correcta: false },
    { id: "f2", texto: "Su antigüedad está totalmente resuelta y ya no se discute.", correcta: false, apoyo: "arte" },
  ] as readonly Afirmacion[],
  conclusion:
    "Hace más de doce mil años ya había gente en estas tierras: tallaban piedra, aprovechaban animales que hoy no existen y comían de todo lo que el entorno ofrecía. Llegaron desde el norte, poco a poco, a lo largo de generaciones. Muchas fechas siguen discutiéndose: así funciona la historia cuando las pruebas son antiguas.",
  // Broad route of arrival from the isthmus, drawn after the conclusion (schematic, not a claim
  // about a specific path).
  ruta: [
    [-79.6, 9.0],
    [-77.6, 8.2],
    [-76.4, 6.8],
    [-75.4, 5.6],
    [-74.2, 4.9],
  ] as readonly (readonly [number, number])[],
} as const;
