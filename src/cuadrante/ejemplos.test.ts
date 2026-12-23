/** Lo que la web cuenta de sus dos semanas de ejemplo tiene que ser verdad. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Clave } from './codigos.ts';
import { faltas } from './cobertura.ts';
import { verDia } from './dia.ts';
import { SABADO, SEMANA_CAMBIO_DE_HORA, SEMANA_CON_HUECO } from './ejemplos.ts';
import { verAvisos, verReto } from './mensajes.ts';

/** El resultado del reto después de cambiar un turno del sábado. */
function mover(nombre: string, clave: Clave): string[] {
  const semana = structuredClone(SEMANA_CON_HUECO);
  semana.gente.find((p) => p.nombre === nombre)!.dias[SABADO] = clave;
  return verReto(SEMANA_CON_HUECO, semana, SABADO).map((m) => `${m.tipo}: ${m.texto}`);
}

test('la portada empieza con un solo hueco, el del sábado por la mañana, y sin avisos', () => {
  const huecos = [...Array(7).keys()].flatMap((d) =>
    faltas(SEMANA_CON_HUECO.gente.map((p) => p.dias[d]!)).map((f) => ({ d, ...f })),
  );
  assert.deepEqual(huecos, [{ d: SABADO, clave: 'M', hay: 1, minimo: 2 }]);
  assert.deepEqual(verAvisos(SEMANA_CON_HUECO), [{ tipo: 'hecho', texto: 'Sin avisos esta semana.' }]);
  assert.deepEqual(verReto(SEMANA_CON_HUECO, SEMANA_CON_HUECO, SABADO), [
    { tipo: 'consejo', texto: 'Elige a alguien en la columna del sábado y cámbiale el turno.' },
  ]);
});

test('el reto tiene una sola solución limpia: que Rubén entre por la mañana', () => {
  const limpias = SEMANA_CON_HUECO.gente.flatMap((p) =>
    (['M', 'T', 'N', 'PB', 'L'] as const)
      .filter((clave) => clave !== p.dias[SABADO] && mover(p.nombre, clave).length === 1)
      .filter((clave) => mover(p.nombre, clave)[0]!.startsWith('hecho'))
      .map((clave) => `${p.nombre} ${clave}`),
  );
  assert.deepEqual(limpias, ['Rubén M']);
});

test('cada persona que se mueve a la mañana trae su consecuencia', () => {
  assert.deepEqual(mover('Bruno', 'M'), [
    'falta: Falta 1 persona de tarde el sábado 16.',
    'aviso: Bruno, sábado 16: solo 8 h de descanso tras el turno T del día anterior.',
  ]);
  assert.deepEqual(mover('Olga', 'M'), ['hecho: El sábado ya está cubierto.', 'aviso: Olga había pedido librar ese día.']);
  assert.deepEqual(mover('Candela', 'M'), ['hecho: El sábado ya está cubierto.', 'aviso: Candela está de vacaciones.']);
  assert.deepEqual(mover('Simón', 'M'), ['hecho: El sábado ya está cubierto.', 'aviso: Simón pierde un día libre.']);
});

test('el sábado, hora a hora: el hueco de la mañana y la gente que hay', () => {
  const dia = verDia(SEMANA_CON_HUECO, SABADO);
  assert.deepEqual(dia.huecos, [{ desde: 0, horas: 8, cuantas: 'Falta 1', que: 'persona' }]);
  assert.deepEqual(dia.pistas.map((p) => p.texto).slice(0, 6), [
    'Libre, lo pidió',
    '15 a 23 h',
    '7 a 15 h',
    '15 a 23 h',
    'Vacaciones',
    '10 a 18 h',
  ]);
  assert.equal(
    dia.enPalabras,
    'Personas en recepción el sábado 16: 1 de 7 a 10 h, 2 de 10 a 15 h, 3 de 15 a 18 h, 2 de 18 a 23 h, 1 de 23 a 7 h.',
  );
});

test('la semana del cambio de hora: la misma pareja de turnos, y solo avisa el domingo', () => {
  const [irene] = SEMANA_CAMBIO_DE_HORA.gente;
  assert.deepEqual([irene!.dias.slice(2, 4), irene!.dias.slice(5, 7)], [['T', 'PF'], ['T', 'PF']]);
  assert.deepEqual(verAvisos(SEMANA_CAMBIO_DE_HORA), [
    { tipo: 'aviso', texto: 'Irene, domingo 28: solo 11 h de descanso tras el turno T del día anterior.' },
  ]);
});

test('las dos semanas empiezan en lunes y tienen siete días', () => {
  for (const { lunes, gente } of [SEMANA_CON_HUECO, SEMANA_CAMBIO_DE_HORA]) {
    assert.equal(new Date(`${lunes}T00:00:00Z`).getUTCDay(), 1);
    assert.ok(gente.every((p) => p.dias.length === 7 && p.previos.length === 7));
  }
});
