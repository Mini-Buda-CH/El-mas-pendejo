// Frases del conductor
// El juego va rotando entre las frases de cada momento
var FRASES = {
  acierto: [
    'Muy bien mi niño, pero no se me maree encima de un ladrillo.',
    'A mamón le atinaste de milagro.',
    'Milagro, estuvo bien tu babosada.',
    'Eso mamona, sigue así.',
  ],
  error: [
    'Si la gente brillara por su inteligencia, tú estarías fundido.',
    'Qué pendejada acabas de decir.',
    'Adiós dinero, gracias a ti.',
    'Ni tu mamá te defiende.',
  ],
  banco: ['Banco, joto.', 'Bancaste, maricón.', 'A lo seguro, culo.'],
  tiempo: ['Creo que no sabes leer un reloj.', 'Ni pedo papi, se acabó el tiempo.'],
  meta: ['Sí se pudo, burro, sí se pudo.'],
  votacion: [
    'Cámara, mis niños, a vender su voto por una despensa.',
    'Hora de jugar a Salinas, hay que ver quién es Colosio.',
  ],

  // Textos fijos de cada pantalla
  // {nombre} y {bolsa} se cambian al mostrarlos
  pantalla: {
    salaVacia: 'Esperando a los posibles pendejos…',
    salaTitulo: 'Cámara mi niño, no se raje.',
    salaFoto: 'Tómale foto papi, o si puedes escribir date.',
    votacionSub: 'Vamos a ver a quién le faltó más ácido fólico.',
    revelandoInicio: 'Vamos a ver quién es Judas…',
    empateTitulo: 'Cámara mis ñeros, están igual de mensos.',
    empateSub: 'El menos wey de ustedes decide quién se muere…',
    eliminado: 'Tú eres el rival más pendejo…',
    adios: '¡Adiós!',
    adiosPanel: '{nombre}, tú eres el rival más pendejo…<br>¡Adiós!',
    finalTitulo: 'Ya vamos por la última vuelta, vamos mis niños.',
    finalVaquita: 'La vaquita es de {bolsa}; el más ñero dice quién empieza… {nombre}',
    ganadorTitulo: 'Bravo papi, te llevas {bolsa}',
    ganadorSub: 'Los alérgicos al conocimiento se van en 0. Por pendejos.',
    espectador: 'Vete a dar una vuelta mi niño, ya aquí no juegas.',
    espectadorSub: 'Ponte en mute mi niño.',
    dentro: 'Como dijo una fina dama, ya estás dentro {nombre}.',
    dentroSub: 'Aguante mi niño, ¿cuál es la prisa?',
    teToca: 'Vas',
    teTocaSub: 'Si quieres, banca antes de oír la pregunta.',
    yaVotaste: 'Ya estás papi',
    yaVotasteSub: 'Vamos a ver quién fue tu Judas mi niño…',
    votar: '¿Quién es el rival más pendejo?',
    votarSub: 'Tu voto es secreto, hasta que vayamos a fusilar a alguien.',
    revelando: 'Vamos a ver cuántos te apuñalaron por la espalda…',
    revelandoSub: 'Mira la pantalla grande.',
    empateCel: 'Milagro mis niños, les faltan las mismas neuronas.',
    empateDecides: '{nombre} eres el más ñero; tú decides a quién le vas a dar el tiro de gracia.',
    seMuere: 'Se muere {nombre}',
    loEjecuta: 'Lo ejecuta {nombre}.',
    seMurio: 'Se murió {nombre}.',
    sobreviviste: 'No inventes, mi niño, quién sabe cómo sobreviviste, ni morir sabes…',
    empiezoYo: 'A los culos no les hacen corridos…',
    empiezaOtro: 'Que se hunda primero {nombre}',
    eresFuerte: 'Eres el más ñero.',
    eligeSub: '¿Quién la bebe y quién la derrama por {bolsa}?',
    decideOtro: '{nombre} el más ñero, decide quién empieza.',
    vasFinal: 'Vas papi',
    vasFinalSub: 'Háblele con huevos…',
    rifate: '{nombre} rífate…',
    vaquita: 'La vaquita es de {bolsa}',
    ganaste: 'Ganaste',
    gano: 'Ganó {nombre}.',
    perdisteSub: 'Ya vimos que te faltó oxígeno al nacer mi niño…',
    masFuerte: 'el más ñero',
    masDebil: 'el más pendejo',
  },
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = FRASES;
}
