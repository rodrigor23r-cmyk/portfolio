import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CODIGOS, type Clave } from './codigos.ts';
import { avisosDeFila, instante, sumarDias } from './reglas.ts';

const HORA = 3_600_000;
const mensajes = (claves: Clave[], primera: string, haceNoches = true) =>
  avisosDeFila(claves.map((c) => CODIGOS[c]), primera, haceNoches).map((dia) => dia.map((a) => a.mensaje));

test('una mañana después de una tarde deja 8 horas de descanso', () => {
  assert.deepEqual(mensajes(['T', 'M'], '2027-02-09'), [[], ['Solo 8 h de descanso tras el turno T del día anterior']]);
});

test('una mañana pegada a una noche no deja descanso', () => {
  assert.deepEqual(mensajes(['N', 'M'], '2027-02-09'), [[], ['Sin descanso tras el turno N del día anterior']]);
});

test('doce horas justas bastan', () => {
  assert.deepEqual(mensajes(['T', 'PF'], '2027-02-10'), [[], []]);
});

test('la noche en que se adelanta el reloj, esas doce horas son once', () => {
  assert.deepEqual(mensajes(['T', 'PF'], '2027-03-27'), [[], ['Solo 11 h de descanso tras el turno T del día anterior']]);
});

test('la noche en que se atrasa el reloj hay una hora más de descanso', () => {
  const salida = instante('2027-10-30', 23);
  assert.equal((instante('2027-10-31', 11) - salida) / HORA, 13);
});

test('un día libre en medio borra el aviso', () => {
  assert.deepEqual(mensajes(['T', 'L', 'M'], '2027-02-09'), [[], [], []]);
});

test('avisa a partir del octavo día seguido, y un libre pone la cuenta a cero', () => {
  const ocho = mensajes(Array<Clave>(8).fill('M'), '2027-02-01');
  assert.deepEqual(ocho.flat(), ['8.º día seguido trabajando']);
  assert.deepEqual(mensajes(['M', 'M', 'M', 'M', 'M', 'M', 'M', 'L', 'M'], '2027-02-01').flat(), []);
});

test('avisa de una noche a quien no las hace', () => {
  assert.deepEqual(mensajes(['N'], '2027-02-09', false), [['Turno de noche (N) a quien no hace noches']]);
  assert.deepEqual(mensajes(['N'], '2027-02-09', true), [[]]);
});

test('las celdas vacías cortan la racha y no dan avisos', () => {
  assert.deepEqual(avisosDeFila([CODIGOS.T, undefined, CODIGOS.M], '2027-02-09', true), [[], [], []]);
});

test('sumar días cruza meses y años', () => {
  assert.equal(sumarDias('2026-12-31', 1), '2027-01-01');
  assert.equal(sumarDias('2027-03-01', -1), '2027-02-28');
});
