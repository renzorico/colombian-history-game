// PROTOTYPE CONTENT for the vertical slice (GAME_DESIGN §9). NOT verified: written from
// general knowledge to test the game loop. Every scene must be rebuilt from pipeline
// claims (content/claims/) before any public release. `fuentePorInvestigar` is where
// to look, not a citation.
import type { Capitulo } from "../../game/types";

export const EL_DORADO: Capitulo = {
  id: "el-dorado",
  numero: 2,
  titulo: "¿Existió El Dorado?",
  subtitulo: "Del mundo muisca a la expedición de 1536",
  intro: [
    "Santa Marta, 1536. En el puerto corren rumores de un reino rico, más allá de las montañas.",
    "Unos hablan de una ciudad de oro. Otros, de un rey cubierto de oro que se sumerge en una laguna.",
    "Tu misión: remontar el río, llegar al altiplano y descubrir qué había de verdad detrás de la leyenda.",
  ],
  inicio: "santa-marta",
  parOro: 16,
  parPlata: 20,
  vista: { centro: [-74.0, 7.6], zoom: 5.6 },
  lugares: [
    {
      id: "santa-marta",
      nombre: "Santa Marta",
      lat: 11.24,
      lon: -74.2,
      anio: 1536,
      escena: {
        titulo: "El puerto de los rumores",
        texto:
          "Desde Santa Marta parte una expedición al mando de Gonzalo Jiménez de Quesada: una columna por tierra y barcos río arriba por el Magdalena. Buscan una ruta al interior y las riquezas de las que todos hablan.",
        testigo: "Narrador",
      },
      pista: {
        id: "rumor",
        texto: "Los rumores hablan de riqueza al interior, pero nadie en el puerto la ha visto.",
        tipo: "pista",
      },
      lamina: { titulo: "Santa Marta, 1536", rareza: "comun" },
      fuentePorInvestigar: "Relaciones de la expedición de Jiménez de Quesada; Archivo General de Indias",
    },
    {
      id: "tamalameque",
      nombre: "Bajo Magdalena",
      lat: 8.86,
      lon: -73.81,
      anio: 1536,
      escena: {
        titulo: "Un río que no termina",
        texto:
          "Meses de avance lento por ciénagas y selva. Calor, hambre y enfermedades. Muchos expedicionarios mueren. El río es el único camino, y también el obstáculo.",
        testigo: "Narrador",
      },
      pista: {
        id: "costo",
        texto: "La expedición pierde a gran parte de sus hombres antes de llegar a la cordillera.",
        tipo: "pista",
      },
      lamina: { titulo: "El Magdalena", rareza: "comun" },
      fuentePorInvestigar: "Crónicas de la expedición; estudios sobre la navegación del Magdalena",
    },
    {
      id: "la-tora",
      nombre: "La Tora",
      lat: 7.07,
      lon: -73.85,
      anio: 1536,
      escena: {
        titulo: "Panes de sal",
        texto:
          "En La Tora, los expedicionarios ven panes de sal y mantas de algodón finas, traídos desde las montañas por comerciantes indígenas. Alguien, arriba, produce y comercia en grande.",
        testigo: "Narrador",
      },
      pista: {
        id: "sal",
        texto: "La sal y las mantas llegaban del altiplano por rutas de comercio indígenas.",
        tipo: "pista",
      },
      lamina: { titulo: "Panes de sal", rareza: "rara" },
      fuentePorInvestigar: "Epítome de la conquista del Nuevo Reino de Granada; estudios sobre comercio muisca",
    },
    {
      id: "opon",
      nombre: "Río Opón",
      lat: 6.01,
      lon: -73.67,
      anio: 1537,
      escena: {
        titulo: "La ruta de la sal",
        texto:
          "La expedición deja el Magdalena y sigue el río Opón, la ruta por la que bajaba la sal. Sube la cordillera entre lluvias y barro, hasta que aparecen campos cultivados y caminos.",
        testigo: "Narrador",
      },
      pista: {
        id: "ruta",
        texto: "No buscaron oro a ciegas: siguieron el camino del comercio de sal.",
        tipo: "pista",
      },
      lamina: { titulo: "Subida a la cordillera", rareza: "comun" },
      fuentePorInvestigar: "Crónicas de la expedición; ICANH",
    },
    {
      id: "zipaquira",
      nombre: "Salinas de Zipaquirá",
      lat: 5.02,
      lon: -74.0,
      anio: 1537,
      escena: {
        titulo: "El oro blanco",
        texto:
          "Los muiscas producían sal en grandes cantidades evaporando agua salada en vasijas de barro. La sal se cambiaba por algodón, coca, oro y otros bienes de tierras vecinas.",
        testigo: "Arqueóloga, hoy",
      },
      pista: {
        id: "riqueza-sal",
        texto: "La gran riqueza muisca era la sal y el comercio, no las minas de oro.",
        tipo: "clave",
      },
      lamina: { titulo: "Vasijas de sal", rareza: "rara" },
      fuentePorInvestigar: "Estudios arqueológicos sobre salinas muiscas (Nemocón, Zipaquirá); ICANH",
    },
    {
      id: "bacata",
      nombre: "Bacatá",
      lat: 4.72,
      lon: -74.21,
      anio: 1537,
      escena: {
        titulo: "La tierra del zipa",
        texto:
          "El territorio muisca estaba organizado en cacicazgos. En el sur gobernaba el zipa de Bacatá; en el norte, el zaque de Hunza. Al llegar, los españoles exigen oro. Muchas piezas que encuentran no se fabricaron con oro de minas propias: el metal llegaba por intercambio.",
        testigo: "Narrador",
      },
      pista: {
        id: "oro-comercio",
        texto: "Los muiscas obtenían gran parte de su oro por intercambio con otras regiones.",
        tipo: "clave",
      },
      lamina: { titulo: "Cacicazgos muiscas", rareza: "rara" },
      fuentePorInvestigar: "Museo del Oro; estudios sobre orfebrería y comercio muisca",
    },
    {
      id: "guatavita",
      nombre: "Laguna de Guatavita",
      lat: 4.98,
      lon: -73.78,
      anio: 1636,
      escena: {
        titulo: "El hombre dorado",
        texto:
          "Un siglo después, el cronista Juan Rodríguez Freyle escribe que, al tomar posesión, el heredero del cacicazgo de Guatavita era cubierto de polvo de oro y navegaba en una balsa hasta el centro de la laguna, donde entregaba ofrendas. «El Dorado» no era un lugar: era una persona, en una ceremonia.",
        testigo: "Cronista, 1636",
      },
      pista: {
        id: "ceremonia",
        texto: "«El Dorado» describía a un hombre en una ceremonia, no una ciudad.",
        tipo: "clave",
      },
      lamina: { titulo: "El Carnero, de Rodríguez Freyle", rareza: "legendaria" },
      fuentePorInvestigar: "Juan Rodríguez Freyle, El Carnero (c. 1636); Biblioteca Nacional",
    },
    {
      id: "sugamuxi",
      nombre: "Sugamuxi",
      lat: 5.72,
      lon: -72.93,
      anio: 1537,
      escena: {
        titulo: "El Templo del Sol",
        texto:
          "En Sugamuxi había un gran templo dedicado al Sol. Los españoles lo saquean y se incendia. Lo que para unos era un lugar sagrado, para otros era un botín.",
        testigo: "Narrador",
      },
      pista: {
        id: "saqueo",
        texto: "La búsqueda de oro llevó al saqueo de lugares sagrados.",
        tipo: "pista",
      },
      lamina: { titulo: "Templo del Sol", rareza: "rara" },
      fuentePorInvestigar: "Crónicas; Museo Arqueológico de Sogamoso",
    },
    {
      id: "pasca",
      nombre: "Pasca",
      lat: 4.31,
      lon: -74.3,
      anio: 1969,
      escena: {
        titulo: "La balsa en la cueva",
        texto:
          "En 1969, en una cueva de Pasca, unos campesinos encuentran una pequeña balsa de oro con un personaje rodeado de acompañantes. Hoy está en el Museo del Oro. Parece mostrar una ceremonia como la que describían las crónicas.",
        testigo: "Narrador",
      },
      pista: {
        id: "balsa",
        texto: "Un objeto muisca muestra una ceremonia en balsa, como la de las crónicas.",
        tipo: "clave",
      },
      lamina: { titulo: "Balsa Muisca", rareza: "legendaria" },
      fuentePorInvestigar: "Museo del Oro, Banco de la República (ficha de la Balsa Muisca)",
    },
  ],
  rutas: [
    { desde: "santa-marta", hasta: "tamalameque", jornadas: 3, via: "por tierra y río Magdalena", puntos: [[-74.2, 11.24], [-74.55, 10.9], [-74.75, 10.2], [-74.4, 9.3], [-73.81, 8.86]] },
    { desde: "tamalameque", hasta: "la-tora", jornadas: 3, via: "río Magdalena", puntos: [[-73.81, 8.86], [-73.85, 8.2], [-73.9, 7.6], [-73.85, 7.07]] },
    { desde: "la-tora", hasta: "opon", jornadas: 3, via: "río Opón y la cordillera", puntos: [[-73.85, 7.07], [-73.7, 6.6], [-73.67, 6.01]] },
    { desde: "opon", hasta: "zipaquira", jornadas: 2, via: "altiplano", puntos: [[-73.67, 6.01], [-73.85, 5.5], [-74.0, 5.02]] },
    { desde: "opon", hasta: "sugamuxi", jornadas: 3, via: "altiplano del norte", puntos: [[-73.67, 6.01], [-73.3, 5.9], [-72.93, 5.72]] },
    { desde: "zipaquira", hasta: "bacata", jornadas: 1, via: "sabana", puntos: [[-74.0, 5.02], [-74.21, 4.72]] },
    { desde: "zipaquira", hasta: "guatavita", jornadas: 1, via: "sabana", puntos: [[-74.0, 5.02], [-73.78, 4.98]] },
    { desde: "bacata", hasta: "guatavita", jornadas: 1, via: "sabana", puntos: [[-74.21, 4.72], [-73.78, 4.98]] },
    { desde: "bacata", hasta: "pasca", jornadas: 1, via: "sabana del sur", puntos: [[-74.21, 4.72], [-74.3, 4.31]] },
    { desde: "guatavita", hasta: "sugamuxi", jornadas: 2, via: "camino del norte", puntos: [[-73.78, 4.98], [-73.36, 5.4], [-72.93, 5.72]] },
  ],
  deduccion: {
    pregunta: "¿Existió El Dorado? Elige las pistas que explican la verdad detrás de la leyenda.",
    afirmaciones: [
      { id: "a1", texto: "«El Dorado» era un hombre cubierto de oro en una ceremonia en la laguna.", correcta: true, pista: "ceremonia" },
      { id: "a2", texto: "La gran riqueza muisca era la sal y el comercio.", correcta: true, pista: "riqueza-sal" },
      { id: "a3", texto: "Gran parte del oro muisca llegaba por intercambio.", correcta: true, pista: "oro-comercio" },
      { id: "a4", texto: "Un objeto muisca muestra una ceremonia en balsa.", correcta: true, pista: "balsa" },
      // Red herring: backed only by the port rumour. Teaches weighing rumour against evidence.
      { id: "f1", texto: "Había una ciudad de oro escondida en la selva.", correcta: false, pista: "rumor" },
      { id: "f2", texto: "Los muiscas tenían enormes minas de oro en la sabana.", correcta: false },
    ],
    conclusion:
      "El Dorado no fue una ciudad: fue el relato de una ceremonia muisca, aumentado por quienes buscaban oro. La verdadera riqueza del altiplano era la sal, el algodón y una red de comercio. La búsqueda del oro costó miles de vidas y destruyó lugares sagrados; en el siglo XVI incluso se intentó desaguar la laguna de Guatavita.",
  },
};
