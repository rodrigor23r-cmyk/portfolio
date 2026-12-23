/**
 * Quién hay en recepción a cada hora de un día, y quién falta. Trasladado de Cuadrante, como las reglas de avisos:
 * los mínimos se cuentan por turno, y un turno partido no suma ni a la mañana ni a la tarde.
 */
import { CODIGOS, type Clave } from './codigos.ts';

/** Las personas que hacen falta cada día en cada turno. */
const MINIMOS: ReadonlyArray<readonly [Clave, number]> = [
  ['M', 2],
  ['T', 2],
  ['N', 1],
];

/** El día se dibuja de 7:00 a 7:00, para que las noches no se partan en dos. */
export const INICIO_EJE = 7;

/** Un trozo del día, en horas contadas desde las 7:00. */
export interface Tramo {
  desde: number;
  horas: number;
}

/** Dónde cae un turno, o nada si el código no tiene horario. */
export function tramo(clave: Clave): Tramo | undefined {
  const { inicio, horas } = CODIGOS[clave];
  if (inicio === undefined || horas === undefined) return undefined;
  const desde = (inicio - INICIO_EJE + 24) % 24;
  return { desde, horas: Math.min(horas, 24 - desde) };
}

export interface Falta {
  clave: Clave;
  hay: number;
  minimo: number;
}

/** Los turnos de un día que no llegan a su mínimo. */
export function faltas(claves: readonly Clave[]): Falta[] {
  return MINIMOS.map(([clave, minimo]) => ({ clave, minimo, hay: claves.filter((c) => c === clave).length })).filter(
    (f) => f.hay < f.minimo,
  );
}

/** Cuántas personas hay en cada una de las 24 horas: la primera es de 7:00 a 8:00. */
export function personasPorHora(claves: readonly Clave[]): number[] {
  const tramos = claves.map(tramo).filter((t) => t !== undefined);
  return Array.from({ length: 24 }, (_, hora) => tramos.filter((t) => t.desde <= hora && hora < t.desde + t.horas).length);
}

export interface Franja extends Tramo {
  personas: number;
}

/** Las 24 horas, agrupadas mientras no cambie el número de personas. */
export function franjas(claves: readonly Clave[]): Franja[] {
  const grupos: Franja[] = [];
  personasPorHora(claves).forEach((personas, hora) => {
    const ultimo = grupos.at(-1);
    if (ultimo?.personas === personas) ultimo.horas++;
    else grupos.push({ desde: hora, horas: 1, personas });
  });
  return grupos;
}
