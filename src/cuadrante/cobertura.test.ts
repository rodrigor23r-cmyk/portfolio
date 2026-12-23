import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Clave } from './codigos.ts';
import { faltas, franjas, personasPorHora, tramo } from './cobertura.ts';

test('el día se dibuja desde las siete: la noche queda al final y no se parte', () => {
  assert.deepEqual(tramo('M'), { desde: 0, horas: 8 });
  assert.deepEqual(tramo('N'), { desde: 16, horas: 8 });
  assert.equal(tramo('L'), undefined);
});

test('un turno partido no suma ni a la mañana ni a la tarde', () => {
  const claves: Clave[] = ['M', 'PB', 'T', 'T', 'N'];
  assert.deepEqual(faltas(claves), [{ clave: 'M', hay: 1, minimo: 2 }]);
  assert.deepEqual(faltas(['M', 'M', 'T', 'T', 'N']), []);
});

test('la gente de cada hora, y las mismas horas agrupadas', () => {
  const claves: Clave[] = ['M', 'PB', 'T', 'T', 'N', 'L', 'V'];
  assert.deepEqual(personasPorHora(claves), [1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1]);
  assert.deepEqual(franjas(claves), [
    { desde: 0, horas: 3, personas: 1 },
    { desde: 3, horas: 5, personas: 2 },
    { desde: 8, horas: 3, personas: 3 },
    { desde: 11, horas: 5, personas: 2 },
    { desde: 16, horas: 8, personas: 1 },
  ]);
});

test('las franjas cubren siempre las 24 horas', () => {
  assert.deepEqual(franjas([]), [{ desde: 0, horas: 24, personas: 0 }]);
  assert.equal(franjas(['TN1', 'TN3', 'PA', 'PF']).reduce((suma, f) => suma + f.horas, 0), 24);
});
