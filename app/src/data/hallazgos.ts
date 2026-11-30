// PROTOTYPE CONTENT. Written from general knowledge to test the game, NOT verified.
// None of this has passed the pipeline (ADR 0001/0003). It is replaced by claims from
// content/claims/ before any public release. `fuentePorInvestigar` names where to look,
// it is not a citation.

export type Tipo = "fact" | "interpretation" | "debate";
export type Region = "caribe" | "pacifica" | "andina" | "orinoquia" | "amazonia" | "insular" | "nacional";

export interface Reto {
  readonly pregunta: string;
  readonly opciones: readonly [string, string, string];
  readonly correcta: 0 | 1 | 2;
  readonly explicacion: string;
}

export interface Hallazgo {
  readonly id: string;
  readonly era: number;
  readonly anio: number; // astronomical year used for ordering and the timeline
  readonly fecha: string;
  readonly titulo: string;
  readonly lugar: string;
  readonly region: Region;
  readonly lat: number;
  readonly lon: number;
  readonly tipo: Tipo;
  readonly texto: string;
  readonly fuentePorInvestigar: string;
  readonly reto: Reto;
}

export const HALLAZGOS: readonly Hallazgo[] = [
  {
    id: "el-abra",
    era: 0,
    anio: -10500,
    fecha: "hace más de 12.000 años",
    titulo: "Abrigos rocosos de El Abra",
    lugar: "Sabana de Bogotá (Cundinamarca)",
    region: "andina",
    lat: 5.0,
    lon: -73.96,
    tipo: "fact",
    texto:
      "En estos abrigos rocosos se encontraron herramientas de piedra de grupos cazadores y recolectores. Son de los rastros humanos más antiguos estudiados en el territorio colombiano.",
    fuentePorInvestigar: "Excavaciones de Correal y van der Hammen; ICANH",
    reto: {
      pregunta: "¿Qué encontraron los arqueólogos en El Abra?",
      opciones: ["Herramientas de piedra", "Monedas de oro", "Una ciudad amurallada"],
      correcta: 0,
      explicacion: "Los primeros pobladores dejaron herramientas de piedra, no metales ni ciudades.",
    },
  },
  {
    id: "la-lindosa",
    era: 0,
    anio: -10000,
    fecha: "fecha en estudio",
    titulo: "Pinturas de la Serranía de La Lindosa",
    lugar: "Guaviare",
    region: "amazonia",
    lat: 2.45,
    lon: -72.75,
    tipo: "debate",
    texto:
      "Miles de pinturas rupestres en rojo muestran animales, personas y figuras geométricas. Cuándo se pintaron sigue en debate: algunos investigadores proponen que las más antiguas tienen más de 10.000 años.",
    fuentePorInvestigar: "Proyecto LastJourney; publicaciones en revistas de arqueología; ICANH",
    reto: {
      pregunta: "¿Por qué esta ficha está marcada como «debate»?",
      opciones: [
        "Porque no se sabe si existen",
        "Porque los expertos no coinciden en su antigüedad",
        "Porque están en otro país",
      ],
      correcta: 1,
      explicacion: "Las pinturas existen; lo discutido es su fecha. Separar hecho y debate es parte del método.",
    },
  },
  {
    id: "san-jacinto",
    era: 1,
    anio: -4000,
    fecha: "hace unos 6.000 años",
    titulo: "Cerámica de San Jacinto",
    lugar: "Montes de María (Bolívar)",
    region: "caribe",
    lat: 9.83,
    lon: -75.12,
    tipo: "fact",
    texto:
      "En San Jacinto se halló cerámica decorada que está entre las más antiguas de América. Muestra que grupos de la región ya fabricaban recipientes de barro miles de años antes de la agricultura intensiva.",
    fuentePorInvestigar: "Investigaciones de Augusto Oyuela-Caycedo; ICANH",
    reto: {
      pregunta: "¿Qué hace especial a la cerámica de San Jacinto?",
      opciones: ["Está hecha de oro", "Está entre las más antiguas de América", "Fue traída de Europa"],
      correcta: 1,
      explicacion: "Su antigüedad la sitúa entre las primeras cerámicas del continente.",
    },
  },
  {
    id: "tumaco-tolita",
    era: 2,
    anio: -300,
    fecha: "c. 600 a. C.–200 d. C.",
    titulo: "Orfebrería Tumaco–La Tolita",
    lugar: "Costa de Nariño",
    region: "pacifica",
    lat: 1.8,
    lon: -78.76,
    tipo: "fact",
    texto:
      "Las sociedades de esta costa del Pacífico trabajaron el oro y el platino con gran detalle, y modelaron figuras de cerámica con rostros y escenas de la vida diaria.",
    fuentePorInvestigar: "Museo del Oro, Banco de la República",
    reto: {
      pregunta: "¿Qué metal, raro en la orfebrería antigua, trabajaron en Tumaco–La Tolita?",
      opciones: ["Hierro", "Platino", "Aluminio"],
      correcta: 1,
      explicacion: "El trabajo del platino es una de las marcas de esta cultura del Pacífico.",
    },
  },
  {
    id: "san-agustin",
    era: 2,
    anio: 100,
    fecha: "primer milenio d. C. (aprox.)",
    titulo: "Estatuas de San Agustín",
    lugar: "Macizo Colombiano (Huila)",
    region: "andina",
    lat: 1.88,
    lon: -76.27,
    tipo: "fact",
    texto:
      "Cientos de esculturas de piedra acompañaban tumbas y lugares ceremoniales. Hoy el parque arqueológico es Patrimonio de la Humanidad.",
    fuentePorInvestigar: "ICANH, Parque Arqueológico de San Agustín; UNESCO",
    reto: {
      pregunta: "¿Para qué servían muchas de las estatuas de San Agustín?",
      opciones: ["Acompañar tumbas y lugares ceremoniales", "Marcar caminos para viajeros", "Decorar mercados"],
      correcta: 0,
      explicacion: "Muchas esculturas estaban asociadas a tumbas y montículos funerarios.",
    },
  },
  {
    id: "teyuna",
    era: 2,
    anio: 800,
    fecha: "c. siglo IX d. C.",
    titulo: "Teyuna (Ciudad Perdida)",
    lugar: "Sierra Nevada de Santa Marta",
    region: "caribe",
    lat: 11.04,
    lon: -73.92,
    tipo: "fact",
    texto:
      "Los tairona construyeron terrazas, escaleras y caminos de piedra en la Sierra Nevada. Los pueblos kogui, arhuaco, wiwa y kankuamo, que viven hoy en la Sierra, la consideran un lugar sagrado.",
    fuentePorInvestigar: "ICANH; organizaciones de los pueblos de la Sierra Nevada",
    reto: {
      pregunta: "¿Qué pueblos viven hoy en la Sierra Nevada de Santa Marta?",
      opciones: ["Ninguno", "Kogui, arhuaco, wiwa y kankuamo", "Solo turistas"],
      correcta: 1,
      explicacion: "Los pueblos de la Sierra existen hoy: no son solo historia.",
    },
  },
  {
    id: "guatavita",
    era: 2,
    anio: 1400,
    fecha: "siglos XIV–XVI (aprox.)",
    titulo: "Laguna de Guatavita",
    lugar: "Cundinamarca",
    region: "andina",
    lat: 4.98,
    lon: -73.78,
    tipo: "interpretation",
    texto:
      "Para los muiscas era un lugar ceremonial donde se hacían ofrendas. Los relatos españoles sobre estas ofrendas alimentaron la leyenda de El Dorado.",
    fuentePorInvestigar: "Museo del Oro (Balsa Muisca); crónicas de Juan Rodríguez Freyle",
    reto: {
      pregunta: "¿Cómo se relaciona Guatavita con la leyenda de El Dorado?",
      opciones: [
        "Allí había una ciudad de oro",
        "Los relatos de ofrendas muiscas alimentaron la leyenda",
        "Allí vivían los conquistadores",
      ],
      correcta: 1,
      explicacion: "La leyenda nació de relatos sobre ofrendas, no de una ciudad de oro real.",
    },
  },
  {
    id: "santa-marta",
    era: 3,
    anio: 1525,
    fecha: "1525",
    titulo: "Fundación de Santa Marta",
    lugar: "Bahía de Santa Marta (Magdalena)",
    region: "caribe",
    lat: 11.24,
    lon: -74.2,
    tipo: "fact",
    texto:
      "Rodrigo de Bastidas fundó Santa Marta en territorio de pueblos indígenas de la costa. Es la ciudad de origen español más antigua que sigue existiendo en Colombia.",
    fuentePorInvestigar: "Archivo General de Indias (capitulación de Bastidas); Biblioteca Nacional",
    reto: {
      pregunta: "¿Quién fundó Santa Marta?",
      opciones: ["Rodrigo de Bastidas", "Simón Bolívar", "Pedro de Heredia"],
      correcta: 0,
      explicacion: "Bastidas, en 1525. Pedro de Heredia fundó Cartagena en 1533.",
    },
  },
  {
    id: "bogota-1538",
    era: 3,
    anio: 1538,
    fecha: "1538",
    titulo: "Fundación de Santafé de Bogotá",
    lugar: "Sabana de Bogotá",
    region: "andina",
    lat: 4.6,
    lon: -74.07,
    tipo: "fact",
    texto:
      "Gonzalo Jiménez de Quesada fundó Santafé en el territorio muisca de Bacatá, tras una expedición que remontó el río Magdalena.",
    fuentePorInvestigar: "Crónicas de la conquista; Archivo General de la Nación",
    reto: {
      pregunta: "¿Qué río remontó la expedición de Jiménez de Quesada?",
      opciones: ["Amazonas", "Magdalena", "Orinoco"],
      correcta: 1,
      explicacion: "El Magdalena fue la gran vía hacia el interior andino.",
    },
  },
  {
    id: "palenque",
    era: 4,
    anio: 1600,
    fecha: "siglo XVII",
    titulo: "San Basilio de Palenque",
    lugar: "Bolívar",
    region: "caribe",
    lat: 10.1,
    lon: -75.2,
    tipo: "fact",
    texto:
      "Personas africanas y afrodescendientes que escaparon de la esclavitud formaron palenques, comunidades libres. San Basilio conserva hasta hoy su lengua, el palenquero, y es Patrimonio Inmaterial de la Humanidad.",
    fuentePorInvestigar: "UNESCO (2005); estudios sobre Benkos Biohó; Archivo General de la Nación",
    reto: {
      pregunta: "¿Qué era un palenque?",
      opciones: [
        "Un fuerte español",
        "Una comunidad libre formada por personas que escaparon de la esclavitud",
        "Un mercado de esclavos",
      ],
      correcta: 1,
      explicacion: "Los palenques fueron una forma de resistencia y libertad.",
    },
  },
  {
    id: "comuneros",
    era: 4,
    anio: 1781,
    fecha: "1781",
    titulo: "Revuelta de los Comuneros",
    lugar: "Socorro (Santander)",
    region: "andina",
    lat: 6.47,
    lon: -73.26,
    tipo: "fact",
    texto:
      "Miles de personas se levantaron contra nuevos impuestos de la Corona. La tradición recuerda a Manuela Beltrán rompiendo el edicto de impuestos en el Socorro.",
    fuentePorInvestigar: "Archivo General de la Nación (Capitulaciones de Zipaquirá)",
    reto: {
      pregunta: "¿Contra qué protestaron los Comuneros?",
      opciones: ["Nuevos impuestos", "La independencia", "La construcción de un puerto"],
      correcta: 0,
      explicacion: "Fue una protesta fiscal, décadas antes de la independencia.",
    },
  },
  {
    id: "expedicion-botanica",
    era: 4,
    anio: 1783,
    fecha: "1783–1816",
    titulo: "Real Expedición Botánica",
    lugar: "Mariquita (Tolima) y Santafé",
    region: "andina",
    lat: 5.2,
    lon: -74.89,
    tipo: "fact",
    texto:
      "Dirigida por José Celestino Mutis, estudió y dibujó miles de plantas del territorio. Sus láminas son hoy un tesoro científico y artístico.",
    fuentePorInvestigar: "Real Jardín Botánico de Madrid (archivo de láminas); Biblioteca Nacional",
    reto: {
      pregunta: "¿Qué produjo la Expedición Botánica?",
      opciones: ["Mapas de minas", "Miles de dibujos de plantas", "Una nueva constitución"],
      correcta: 1,
      explicacion: "Sus láminas botánicas son una de las grandes obras científicas de la época.",
    },
  },
  {
    id: "20-julio",
    era: 5,
    anio: 1810,
    fecha: "20 de julio de 1810",
    titulo: "Junta de Santafé",
    lugar: "Santafé de Bogotá",
    region: "andina",
    lat: 4.598,
    lon: -74.076,
    tipo: "interpretation",
    texto:
      "Un altercado en la plaza mayor desembocó en la creación de una Junta de gobierno. Hoy se conmemora como el inicio de la independencia, aunque el proceso fue largo y con muchos actores en distintas regiones.",
    fuentePorInvestigar: "Acta de la Junta del 20 de julio; Biblioteca Nacional",
    reto: {
      pregunta: "¿Por qué esta ficha es «interpretación» y no solo «hecho»?",
      opciones: [
        "Porque no ocurrió",
        "Porque llamarlo «inicio de la independencia» es una lectura posterior",
        "Porque pasó en otro país",
      ],
      correcta: 1,
      explicacion: "El hecho es la Junta; su significado como «inicio» es una interpretación.",
    },
  },
  {
    id: "boyaca",
    era: 5,
    anio: 1819,
    fecha: "7 de agosto de 1819",
    titulo: "Batalla de Boyacá",
    lugar: "Puente de Boyacá",
    region: "andina",
    lat: 5.45,
    lon: -73.36,
    tipo: "fact",
    texto:
      "Tras cruzar los Llanos y el páramo de Pisba, el ejército patriota venció a las tropas realistas. La batalla abrió el camino hacia Santafé.",
    fuentePorInvestigar: "Partes de guerra; Archivo General de la Nación",
    reto: {
      pregunta: "¿Qué cruzó el ejército patriota antes de la batalla?",
      opciones: ["El desierto de La Guajira", "Los Llanos y el páramo de Pisba", "El río Amazonas"],
      correcta: 1,
      explicacion: "La campaña pasó de los Llanos a los Andes por el páramo de Pisba.",
    },
  },
  {
    id: "rionegro",
    era: 6,
    anio: 1863,
    fecha: "1863",
    titulo: "Constitución de Rionegro",
    lugar: "Rionegro (Antioquia)",
    region: "andina",
    lat: 6.15,
    lon: -75.37,
    tipo: "fact",
    texto:
      "Creó los Estados Unidos de Colombia, un sistema federal en el que los estados tenían gran autonomía. Rigió hasta la Constitución de 1886.",
    fuentePorInvestigar: "Texto constitucional de 1863; Biblioteca Luis Ángel Arango",
    reto: {
      pregunta: "¿Qué tipo de país creó la Constitución de 1863?",
      opciones: ["Una monarquía", "Una federación de estados", "Un virreinato"],
      correcta: 1,
      explicacion: "Los Estados Unidos de Colombia fueron un sistema federal.",
    },
  },
  {
    id: "panama",
    era: 6,
    anio: 1903,
    fecha: "1903",
    titulo: "Separación de Panamá",
    lugar: "Ciudad de Panamá",
    region: "nacional",
    lat: 8.98,
    lon: -79.52,
    tipo: "fact",
    texto:
      "Panamá, entonces parte de Colombia, se declaró independiente con apoyo de Estados Unidos, interesado en construir el canal.",
    fuentePorInvestigar: "Documentos diplomáticos; Biblioteca Nacional",
    reto: {
      pregunta: "¿Qué obra estaba en el centro de la separación de Panamá?",
      opciones: ["Un ferrocarril a Bogotá", "El canal interoceánico", "Un puerto en el Pacífico colombiano"],
      correcta: 1,
      explicacion: "El interés de Estados Unidos en el canal fue clave.",
    },
  },
  {
    id: "bananeras",
    era: 7,
    anio: 1928,
    fecha: "diciembre de 1928",
    titulo: "Huelga y masacre de las bananeras",
    lugar: "Ciénaga (Magdalena)",
    region: "caribe",
    lat: 11.01,
    lon: -74.25,
    tipo: "debate",
    texto:
      "Trabajadores de la zona bananera, donde operaba la United Fruit Company, hicieron huelga. El ejército disparó contra los huelguistas en Ciénaga. El número de muertos sigue en debate: las cifras de la época varían mucho según la fuente.",
    fuentePorInvestigar: "Debates en el Congreso (1929); informes oficiales y diplomáticos; prensa de la época",
    reto: {
      pregunta: "¿Por qué no hay una sola cifra de muertos en esta ficha?",
      opciones: [
        "Porque nadie murió",
        "Porque las fuentes de la época dan cifras muy distintas",
        "Porque es un secreto",
      ],
      correcta: 1,
      explicacion: "Cuando las fuentes no coinciden, mostramos el rango y quién dice qué.",
    },
  },
  {
    id: "bogotazo",
    era: 8,
    anio: 1948,
    fecha: "9 de abril de 1948",
    titulo: "Asesinato de Gaitán y el Bogotazo",
    lugar: "Bogotá",
    region: "andina",
    lat: 4.601,
    lon: -74.072,
    tipo: "fact",
    texto:
      "El líder liberal Jorge Eliécer Gaitán fue asesinado en el centro de Bogotá. Siguieron disturbios y destrucción en la ciudad y en otras regiones.",
    fuentePorInvestigar: "Prensa de la época; Archivo General de la Nación; estudios históricos",
    reto: {
      pregunta: "¿Qué ocurrió el 9 de abril de 1948?",
      opciones: ["Se firmó la paz", "Fue asesinado Jorge Eliécer Gaitán", "Se fundó Bogotá"],
      correcta: 1,
      explicacion: "Su asesinato desató el Bogotazo.",
    },
  },
  {
    id: "frente-nacional",
    era: 8,
    anio: 1958,
    fecha: "1958–1974",
    titulo: "Frente Nacional",
    lugar: "Colombia",
    region: "nacional",
    lat: 4.64,
    lon: -74.1,
    tipo: "fact",
    texto:
      "Liberales y conservadores acordaron alternarse la presidencia y repartirse los cargos públicos durante 16 años. El acuerdo fue aprobado en un plebiscito en 1957.",
    fuentePorInvestigar: "Texto del plebiscito de 1957; Registraduría",
    reto: {
      pregunta: "¿Qué acordaron los partidos en el Frente Nacional?",
      opciones: ["Disolverse", "Alternarse la presidencia", "Prohibir las elecciones"],
      correcta: 1,
      explicacion: "Alternancia y reparto de cargos entre los dos partidos.",
    },
  },
  {
    id: "constitucion-1991",
    era: 9,
    anio: 1991,
    fecha: "1991",
    titulo: "Constitución de 1991",
    lugar: "Bogotá",
    region: "nacional",
    lat: 4.596,
    lon: -74.077,
    tipo: "fact",
    texto:
      "Una Asamblea Nacional Constituyente redactó una nueva constitución que reemplazó la de 1886. Reconoció a Colombia como un país pluriétnico y multicultural y creó la acción de tutela.",
    fuentePorInvestigar: "Texto de la Constitución de 1991 (arts. 7 y 86)",
    reto: {
      pregunta: "¿Qué constitución fue reemplazada por la de 1991?",
      opciones: ["La de 1886", "La de 1863", "La de 1821"],
      correcta: 0,
      explicacion: "La Constitución de 1886 rigió, con reformas, durante más de un siglo.",
    },
  },
  {
    id: "acuerdo-2016",
    era: 10,
    anio: 2016,
    fecha: "2016",
    titulo: "Acuerdo de paz con las FARC-EP",
    lugar: "Bogotá",
    region: "nacional",
    lat: 4.598,
    lon: -74.073,
    tipo: "fact",
    texto:
      "Tras negociaciones en La Habana, el Gobierno y las FARC-EP firmaron un acuerdo final. Un primer texto fue rechazado en el plebiscito de octubre de 2016; un texto modificado se firmó en noviembre y fue refrendado por el Congreso.",
    fuentePorInvestigar: "Texto del Acuerdo Final; Registraduría (resultados del plebiscito)",
    reto: {
      pregunta: "¿Qué pasó con el primer texto del acuerdo en el plebiscito de 2016?",
      opciones: ["Fue aprobado", "Fue rechazado", "No hubo plebiscito"],
      correcta: 1,
      explicacion: "Ganó el «No»; después se firmó un texto modificado.",
    },
  },
];
