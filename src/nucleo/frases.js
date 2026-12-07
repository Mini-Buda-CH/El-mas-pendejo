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
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = FRASES;
}
