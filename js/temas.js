/* El cancionero: temas escritos a mano, nota a nota. Cada uno son cuatro acordes y una melodía de pocas notas que se queda.
   Todo está en Do (menor o mayor) y luego se lleva al tono de la canción.
   ac: los cuatro compases, separados por |; dos acordes en un compás se reparten la mitad cada uno.
   m: la melodía, compás a compás: semicorchea, nota y cuánto dura («0G4-6»). fin: cómo acaba la segunda vez, en vez del cuarto compás; si lleva acordes delante de los dos puntos, también cambian.
   Las reglas, que son las de siempre: un motivo corto, que se repite, que cambia una sola cosa y que deja silencio para respirar. */
window.Y = window.Y || {};
(() => {
'use strict';
/** Los acordes: fundamental para el bajo, su quinta y las notas de la mano, abiertas para que no se emborronen. */
const AC = {
  Cm9: [0, 7, [51, 55, 58, 62]], Fm9: [5, 7, [44, 51, 55, 60]], Fm7: [5, 7, [51, 56, 60]], Abmaj9: [8, 7, [48, 51, 55, 58]], Gm7: [7, 7, [50, 53, 58]], G7b9: [7, 7, [47, 53, 56, 62]], 'Dm7b5': [2, 6, [48, 53, 56]], Ebmaj9: [3, 7, [50, 55, 58, 65]], Bb9sus: [10, 7, [44, 53, 60, 63]], Bb13: [10, 7, [44, 50, 55, 60]], F13: [5, 7, [51, 57, 62]], Bbm9: [10, 7, [49, 53, 56, 60]], Eb13: [3, 7, [49, 55, 60]], Am7b5: [9, 6, [51, 55, 60]],
  Fmaj9: [5, 7, [52, 57, 60, 67]], Em7: [4, 7, [50, 55, 59, 64]], Dm9: [2, 7, [48, 53, 57, 64]], Cmaj9: [0, 7, [47, 52, 55, 62]], G13: [7, 7, [53, 59, 64]], A7alt: [9, 12, [49, 55, 59, 65]], Am9: [9, 7, [48, 52, 55, 59]], G9sus: [7, 7, [53, 57, 60, 64]],
};
/** id, nombre, 1 = menor, acordes, melodía, final de la segunda vez y dónde le pega más: h hip hop, c house, * los dos. */
const T = [
  // el mismo motivo sobre acordes que cambian: la nota larga cada vez dice otra cosa
  ['ventana', 1, 'Cm9 | Fm9 | Abmaj9 | G7b9', '0G4-6 6Bb4-2 8C5-7 | 0G4-6 6Bb4-2 8C5-7 | 0G4-6 6Bb4-2 8Eb5-7 | 0D5-6 6C5-2 8B4-7', 'G7b9 Cm9: 0D5-4 4C5-2 6B4-2 8C5-8', 'h'],
  // tres notas que suben y una que contesta
  ['calle', 1, 'Dm7b5 | G7b9 | Cm9 | Cm9', '4F4-2 6Ab4-2 8C5-7 | 0B4-10 | 4Eb4-2 6G4-2 8Bb4-7 | 0G4-10', '0C5-12', 'h'],
  ['domingo', 0, 'Fmaj9 | Em7 | Dm9 | Cmaj9', '0E5-6 6D5-2 8C5-7 | 0B4-10 | 0C5-6 6B4-2 8A4-7 | 0G4-10', '0G4-4 4B4-4 8D5-8', '*'],
  ['barrio', 1, 'Cm9 | Abmaj9 | Ebmaj9 | Bb9sus', '0D5-3 3C5-3 6G4-9 | 0C5-3 3Bb4-3 6G4-9 | 0D5-3 3C5-3 6G4-9 | 0F4-4 4G4-4 8C5-7', '0F4-4 4Bb4-4 8C5-8', '*'],
  ['nana', 1, 'Cm9 | F13 | Cm9 | F13', '0D5-4 4C5-2 6Bb4-9 | 0A4-6 6G4-2 8A4-7 | 0D5-4 4C5-2 6Bb4-9 | 0A4-5 6C5-2 8D5-7', '0A4-4 4G4-12', '*'],
  ['escalera', 1, 'Abmaj9 | G7b9 | Cm9 | Bbm9 Eb13', '0C5-6 6Bb4-2 8G4-7 | 0Ab4-6 6G4-2 8F4-7 | 0G4-14 | 4Ab4-2 6Bb4-2 8C5-7', '4Bb4-2 6Ab4-2 8G4-8', 'h'],
  ['reloj', 1, 'Cm9 | Cm9 | Fm9 | Fm9', '0G4-2 2Bb4-2 4C5-9 | 8Bb4-2 10G4-6 | 0Ab4-2 2C5-2 4Eb5-9 | 8C5-2 10Ab4-6', '8C5-2 10G4-6', '*'],
  ['lluvia', 0, 'Dm9 | G13 | Cmaj9 | A7alt', '0E5-3 3C5-3 6A4-9 | 0E5-3 3B4-3 6A4-9 | 0D5-3 3B4-3 6G4-9 | 8A4-2 10B4-2 12C#5-4', '8G4-2 10A4-2 12B4-4', 'h'],
  // notas largas: casi un canto
  ['niebla', 1, 'Abmaj9 | Abmaj9 | Cm9 | Bb9sus', '0G4-13 | 0C5-8 8Bb4-7 | 0G4-13 | 0F4-8 8G4-7', '0F4-8 8C5-8', '*'],
  ['metro', 1, 'Cm9 | F13 | Ebmaj9 | F13', '4G4-2 6C5-2 8D5-4 12C5-4 | 8A4-7 | 4G4-2 6C5-2 8D5-4 12C5-4 | 8G4-7', '0A4-4 4C5-4 8D5-8', '*'],
  // la misma frase tres veces mientras el bajo baja por debajo
  ['taxi', 1, 'Cm9 | Am7b5 | Abmaj9 | G7b9', '0Eb5-6 6D5-2 8C5-7 | 0Eb5-6 6D5-2 8C5-7 | 0Eb5-6 6D5-2 8C5-7 | 0D5-6 6C5-2 8B4-7', 'G7b9 Cm9: 0D5-4 4B4-4 8C5-8', '*'],
  ['merienda', 0, 'Cmaj9 | Am9 | Fmaj9 | G9sus', '0E5-6 6D5-2 8G4-7 | 0E5-6 6D5-2 8C5-7 | 0E5-6 6D5-2 8A4-7 | 0D5-4 4C5-4 8D5-7', '0D5-4 4E5-4 8C5-8', '*'],
  ['muelle', 1, 'Cm9 | Abmaj9 G7b9 | Cm9 | Abmaj9 G7b9', '0C5-2 3C5-2 6Bb4-2 8G4-7 | 0C5-2 3C5-2 6Bb4-2 8B4-7 | 0C5-2 3C5-2 6Bb4-2 8G4-7 | 0C5-2 3Bb4-2 6Ab4-2 8B4-7', '0C5-2 3Bb4-2 6Ab4-2 8G4-8', 'h'],
  ['vecinos', 1, 'Cm9 Fm7 | Bb13 Ebmaj9 | Abmaj9 Dm7b5 | G7b9', '0D5-7 8C5-7 | 0C5-7 8Bb4-7 | 0Bb4-7 8Ab4-7 | 0Ab4-7 8B4-7', 'G7b9 Cm9: 0Ab4-4 4G4-4 8C5-8', 'h'],
  ['parque', 0, 'Fmaj9 | Fmaj9 | Em7 | A7alt', '0A4-2 2C5-2 4E5-9 | 8C5-2 10A4-6 | 0G4-2 2B4-2 4D5-9 | 8C#5-4 12B4-4', '8B4-2 10G4-6', 'h'],
  ['sotano', 1, 'Cm9 | Cm9 | Abmaj9 | Bb9sus', '2G4-2 6Bb4-2 10C5-6 | 8G4-7 | 2G4-2 6Bb4-2 10C5-6 | 0D5-5 6C5-9', '0F4-5 6G4-10', 'c'],
  ['azotea', 1, 'Fm9 | Fm9 | Gm7 | Gm7', '0C5-6 6Bb4-2 8G4-7 | 8Ab4-7 | 0D5-6 6C5-2 8Bb4-7 | 8G4-2 10Bb4-6', '8F4-2 10G4-6', 'c'],
  ['azulejo', 0, 'Fmaj9 | G13 | Em7 | Am9', '0E5-2 3E5-2 6D5-2 8C5-7 | 0D5-2 3D5-2 6C5-2 8B4-7 | 0D5-2 3D5-2 6B4-2 8G4-7 | 0A4-3 3B4-3 6C5-9', '0G4-3 3B4-3 6C5-10', 'c'],
  ['organillo', 0, 'Dm9 | Em7 | Fmaj9 | Em7', '0A4-2 3C5-2 6D5-9 | 0A4-2 3B4-2 6D5-9 | 0A4-2 3C5-2 6E5-9 | 0D5-2 3B4-2 6G4-9', '0D5-2 3B4-2 6A4-10', 'c'],
  // dos notas y silencio: el ritmo hace lo demás
  ['holanda', 1, 'Cm9 | Cm9 | Cm9 | Cm9', '0G4-3 6Bb4-3 | 0C5-9 | 0G4-3 6Bb4-3 | 0F4-3 6G4-9', '0D5-3 6C5-10', 'c'],
  ['ultimotren', 1, 'Abmaj9 | Gm7 | Fm9 | Gm7', '0C5-8 8Bb4-8 | 0G4-13 | 0Ab4-8 8G4-8 | 0F4-13', '0Bb4-8 8C5-8', '*'],
  ['luz', 0, 'Cmaj9 | Fmaj9 | Cmaj9 | Fmaj9', '0G4-2 2C5-2 4D5-2 6E5-9 | 4C5-4 8A4-7 | 0G4-2 2C5-2 4D5-2 6E5-9 | 0C5-4 4A4-4 8G4-7', '0D5-4 4C5-4 8C5-8', '*'],
  ['marea', 1, 'Ebmaj9 | Cm9 | Fm7 | Bb13', '0Bb4-3 3C5-3 6D5-9 | 0Bb4-3 3C5-3 6G4-9 | 0C5-3 3Bb4-3 6Ab4-9 | 0G4-3 3Bb4-3 6C5-9', '0C5-3 3Bb4-3 6G4-10', '*'],
  ['cristal', 1, 'Cm9 | Fm9 | Cm9 | Abmaj9', '6C5-2 8D5-2 10Eb5-6 | 2D5-2 4C5-9 | 6C5-2 8D5-2 10Eb5-6 | 2C5-2 4G4-9', '2D5-2 4C5-10', '*'],
  ['paseo', 1, 'Cm9 | F13 | Cm9 | F13', '0G4-3 3C5-3 6D5-9 | 0C5-3 3A4-3 6G4-9 | 0G4-3 3C5-3 6Eb5-9 | 0D5-3 3C5-3 6A4-9', '0A4-3 3C5-3 6D5-10', '*'],
  // cada salto es un poco más grande que el anterior
  ['faro', 1, 'Abmaj9 | Bb9sus | Cm9 | Cm9', '0G4-4 4C5-4 8Bb4-7 | 0F4-4 4D5-4 8C5-7 | 0G4-4 4Eb5-4 8D5-7 | 0C5-12', '0D5-4 4Bb4-4 8C5-8', '*'],
  ['terraza', 0, 'Cmaj9 | Am9 | Dm9 | G13', '2E5-2 6D5-2 8B4-7 | 2E5-2 6D5-2 8C5-7 | 2E5-2 6C5-2 8A4-7 | 2B4-2 6D5-2 8E5-7', 'G13 Cmaj9: 2B4-2 6D5-2 8E5-8', '*'],
  ['neon', 1, 'Fm9 | Cm9 | Fm9 | G7b9', '0G4-2 2Ab4-2 4C5-9 | 0G4-2 2Bb4-2 4D5-9 | 0G4-2 2Ab4-2 4Eb5-9 | 0D5-6 6C5-2 8B4-7', 'G7b9 Cm9: 0D5-4 4B4-4 8C5-8', '*'],
  ['patio', 1, 'Cm9 | Bb9sus | Abmaj9 | Gm7', '0Eb5-3 3D5-3 6C5-9 | 0D5-3 3C5-3 6Bb4-9 | 0C5-3 3Bb4-3 6G4-9 | 4Bb4-4 8D5-7', '4Bb4-4 8C5-8', '*'],
  ['toldo', 0, 'Am9 | Fmaj9 | Cmaj9 | G9sus', '0C5-4 4B4-2 6G4-9 | 0C5-4 4B4-2 6A4-9 | 0C5-4 4B4-2 6G4-9 | 0A4-4 4C5-2 6D5-9', '0A4-4 4B4-2 6C5-10', '*'],
  // a la manera de las casas de Nueva York y Nueva Jersey: dos acordes que no paran, o la melodía bajando por la nota de arriba
  ['escalon', 1, 'Cm9 | Gm7 | Fm9 | Fm9', '0Eb5-10 | 0D5-10 | 0C5-6 6Bb4-2 8C5-7 | 8G4-2 10Bb4-6', '8Bb4-2 10G4-6', 'c'],
  ['cocina', 1, 'Cm9 Fm7 | Cm9 Fm7 | Cm9 Fm7 | Cm9 Bb13', '0G4-3 3Bb4-3 8C5-7 | 8Ab4-7 | 0G4-3 3Bb4-3 8C5-7 | 8D5-7', '0Bb4-6 8G4-8', 'c'],
  ['verano', 0, 'Fmaj9 | Em7 | Fmaj9 | Em7', '4A4-2 6C5-2 8E5-7 | 8D5-2 10B4-6 | 4A4-2 6C5-2 8E5-7 | 8D5-2 10G4-6', '4D5-4 8B4-8', 'c'],
  ['almacen', 1, 'Cm9 Gm7 | Cm9 Gm7 | Abmaj9 Gm7 | Abmaj9 Gm7', '0D5-3 3C5-3 8Bb4-7 | 8G4-7 | 0C5-3 3Bb4-3 8D5-7 | 8Bb4-7', '0C5-3 3Bb4-3 8G4-8', 'c'],
  // muy pocas notas, altas y a contratiempo, encima de unos acordes que no paran: así son los house que más gustan
  ['patines', 1, 'Fm9 | Gm7 | Cm9 | Cm9', '3C5-3 6Eb5-9 | 3D5-3 6Bb4-9 | 3C5-3 6G4-9 | ', '8Bb4-2 10C5-6', 'c'],
  ['vinilo', 1, 'Cm9 | Fm9 | Abmaj9 | Gm7', '8Eb5-2 10D5-2 12C5-4 | | 11D5-3 14C5-4 | ', '6Bb4-4 10G4-6', 'c'],
  ['piscina', 1, 'Cm9 | Cm9 | Fm9 | Fm9', '6G4-4 10C5-6 | | 6Ab4-4 10C5-6 | 6Bb4-2 8G4-8', '6D5-4 10C5-6', 'c'],
  ['ascensor', 1, 'Abmaj9 | Bb13 | Cm9 | Gm7', '0C5-3 3Eb5-5 | 3D5-3 6C5-8 | 0G4-3 3Bb4-5 | 10D5-2 12Bb4-4', '6D5-4 10G4-6', 'c'],
  ['lunes', 1, 'Cm9 | Fm9 | Cm9 | Gm7', '2G4-2 6Bb4-2 10C5-6 | 2Ab4-2 6C5-2 10Eb5-6 | 2G4-2 6Bb4-2 10C5-6 | 10D5-6', '10Bb4-2 12G4-4', 'c'],
  ['balcon', 0, 'Fmaj9 | Em7 | Am9 | Am9', '6E5-4 10C5-6 | 6D5-4 10B4-6 | 6C5-4 10A4-6 | ', '8G4-2 10A4-6', 'c'],
  ['conserje', 1, 'Abmaj9 | Gm7 | Fm9 | Gm7', '0G4-6 6C5-8 | 0F4-6 6Bb4-8 | 0G4-6 6Ab4-8 | 6Bb4-2 8D5-7', '6F4-2 8G4-8', 'c'],
  ['regreso', 1, 'Cm9 | Abmaj9 | Fm9 | Bb13', '11Bb4-2 13C5-6 | | 11Ab4-2 13C5-6 | 10D5-6', '10D5-2 12C5-4', 'c'],
];
const NOTA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const nota = (s) => { const m = /^([A-G])([b#]?)(\d)$/.exec(s); return NOTA[m[1]] + (m[2] === 'b' ? -1 : m[2] ? 1 : 0) + 12 * (+m[3] + 1); };
const comp = (s, c) => s.trim().split(/\s+/).filter(Boolean).map((q) => { const m = /^(\d+)([A-G][b#]?\d)-(\d+)$/.exec(q); return [c * 16 + +m[1], nota(m[2]), +m[3]]; });
/** Cada tema listo para tocar: ac = [{ s, l, r, q, v }] y los dos finales de la melodía, m1 y m2, de cuatro compases. */
const acordes = (c, i) => { const L = c.trim().split(/\s+/); return L.map((n, j) => ({ s: i * 16 + j * 16 / L.length, l: 16 / L.length, r: AC[n][0], q: AC[n][1], v: AC[n][2], n, M: /maj|^F13|^G13|^G9|^Bb1|^Bb9|^Eb/.test(n) ? 1 : 0 })); };
/** La mano deja sitio a la melodía: si una nota suya queda a un semitono de la que canta, baja un tono (la novena se vuelve fundamental; la séptima mayor, sexta). */
const cede = (A, m) => A.map((a) => ({ ...a, v: a.v.map((v) => m.some(([s, p, l]) => Math.min(s + l, a.s + a.l) - Math.max(s, a.s) > 1.4 && (p - v === 13 || p - v === 1)) ? v - 2 : v) }));
Y.temas = T.map(([id, men, ac, m, fin, est]) => {
  const A = ac.split('|'), a1 = A.flatMap(acordes), [f0, f1] = fin.includes(':') ? fin.split(':') : [null, fin], a2 = f0 ? A.slice(0, 3).concat(f0).flatMap(acordes) : a1, C = m.split('|'), m1 = C.flatMap(comp), m2 = C.slice(0, 3).flatMap(comp).concat(comp(f1, 3));
  return { id, men, est, ac: a1, m1, m2, a1: cede(a1, m1), a2: cede(a2, m2), alto: Math.max(...m1.concat(m2).map((q) => q[1])), bajo: Math.min(...a1.flatMap((a) => a.v)) };
});
Y.temas.AC = AC;
})();
