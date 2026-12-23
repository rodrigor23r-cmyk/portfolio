import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deudaMostrada, pagar } from './saldo.ts';

/** Un ticket de 10,01 € a medias: 5,005 € por persona, que son 1.001 medios céntimos. */
const DEUDA = 1001;

test('sin la regla, la deuda de un céntimo va y viene sin fin', () => {
  const vistas: number[] = [];
  for (let saldo = DEUDA, i = 0; i < 5; i++, saldo = pagar(saldo, false)) vistas.push(deudaMostrada(saldo, false));
  assert.deepEqual(vistas, [501, -1, 1, -1, 1]);
});

test('con la regla, un solo pago deja las cuentas en paz', () => {
  assert.equal(deudaMostrada(DEUDA, true), 501);
  assert.equal(deudaMostrada(pagar(DEUDA, true), true), 0);
});

test('un céntimo entero sigue siendo una deuda', () => {
  assert.equal(deudaMostrada(2, true), 1);
  assert.equal(deudaMostrada(-2, true), -1);
});

test('todos los saldos hasta 5.000 €, a favor y en contra: con la regla, un pago basta; sin ella, los impares no acaban', () => {
  const conDeuda: number[] = [];
  const sinExplicar: number[] = [];
  for (let saldo = -1_000_000; saldo <= 1_000_000; saldo++) {
    if (deudaMostrada(pagar(saldo, true), true) !== 0) conDeuda.push(saldo);
    const sigueDebiendo = deudaMostrada(pagar(pagar(saldo, false), false), false) !== 0;
    if (sigueDebiendo !== (saldo % 2 !== 0)) sinExplicar.push(saldo);
  }
  assert.deepEqual(conDeuda, []);
  assert.deepEqual(sinExplicar, []);
});
