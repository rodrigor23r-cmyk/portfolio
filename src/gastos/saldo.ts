/**
 * La regla del medio céntimo de Gastos comunes, trasladada de Java a TypeScript para esta web.
 *
 * El saldo se lleva en medios céntimos, siempre enteros: así, partir un ticket entre dos no pierde nada
 * y no intervienen los decimales del navegador, que no saben representar 0,1 con exactitud. En la
 * aplicación, el mismo papel lo hace BigDecimal.
 */

/**
 * La deuda que enseña la pantalla, en céntimos. Positiva si el saldo es a favor de quien pagó.
 *
 * @param saldo     en medios céntimos
 * @param conRegla  si es cierto, un resto menor que un céntimo no se considera deuda
 */
export function deudaMostrada(saldo: number, conRegla: boolean): number {
  const resto = Math.abs(saldo);
  if (conRegla && resto < 2) return 0;
  return Math.sign(saldo) * Math.floor((resto + 1) / 2); // el medio céntimo se redondea hacia arriba
}

/** El saldo que queda después de pagar justo lo que pide la pantalla. */
export function pagar(saldo: number, conRegla: boolean): number {
  return saldo - 2 * deudaMostrada(saldo, conRegla);
}
