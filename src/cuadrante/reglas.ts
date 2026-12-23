/**
 * Las reglas que avisan en Cuadrante, trasladadas de Java a TypeScript para esta web.
 * Son funciones puras: reciben una fila de turnos y devuelven los avisos de cada día.
 *
 * Avisan y no bloquean: la decisión es de quien hace el cuadrante.
 */
import type { Codigo } from './codigos.ts';

export interface Aviso {
  tipo: 'NOCHE' | 'DIAS_SEGUIDOS' | 'DESCANSO';
  mensaje: string;
}

export const REGLAS = { descansoMinimoHoras: 12, maxDiasSeguidos: 7 };

const HORA = 3_600_000;
const DIA = 24 * HORA;

const relojDeMadrid = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Europe/Madrid',
  hourCycle: 'h23',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
});

/** Cuánto va por delante de UTC el reloj de Madrid en un instante: una hora en invierno y dos en verano. */
function desfase(instante: number): number {
  const partes = relojDeMadrid.formatToParts(instante);
  const dice = (tipo: Intl.DateTimeFormatPartTypes) => Number(partes.find((p) => p.type === tipo)!.value);
  return Date.UTC(dice('year'), dice('month') - 1, dice('day'), dice('hour'), dice('minute')) - instante;
}

/**
 * El instante real de una hora de reloj en Madrid. La hora puede pasar de 24: un turno de noche acaba
 * a las 31 del día en que empieza. Las horas que el cambio de marzo se salta o el de octubre repite se
 * resuelven como en java.time, que es lo que usa la aplicación.
 */
export function instante(fecha: string, hora: number): number {
  const reloj = Date.parse(`${fecha}T00:00:00Z`) + hora * HORA;
  const antes = desfase(reloj - DIA);
  const despues = desfase(reloj + DIA);
  if (antes === despues || desfase(reloj - antes) === antes) return reloj - antes;
  return desfase(reloj - despues) === despues ? reloj - despues : reloj - antes;
}

/** La fecha que cae n días después (o antes, si n es negativo), en formato AAAA-MM-DD. */
export function sumarDias(fecha: string, n: number): string {
  return new Date(Date.parse(`${fecha}T00:00:00Z`) + n * DIA).toISOString().slice(0, 10);
}

function avisoDeDescanso(ayer: Codigo, hoy: Codigo, fechaDeHoy: string, minimo: number): Aviso | undefined {
  if (ayer.inicio === undefined || ayer.horas === undefined || hoy.inicio === undefined) return undefined;
  const salida = instante(sumarDias(fechaDeHoy, -1), ayer.inicio + ayer.horas);
  const horas = (instante(fechaDeHoy, hoy.inicio) - salida) / HORA;
  if (horas >= minimo) return undefined;
  const cuanto = horas <= 0 ? 'Sin descanso' : `Solo ${Math.trunc(horas)} h de descanso`;
  return { tipo: 'DESCANSO', mensaje: `${cuanto} tras el turno ${ayer.etiqueta} del día anterior` };
}

/**
 * Los avisos de una persona, un grupo por día.
 *
 * @param fila     sus códigos, día a día; undefined si la celda está vacía
 * @param primera  la fecha del primer código de la fila
 */
export function avisosDeFila(
  fila: ReadonlyArray<Codigo | undefined>,
  primera: string,
  haceNoches: boolean,
  reglas = REGLAS,
): Aviso[][] {
  let racha = 0;
  return fila.map((hoy, i) => {
    racha = hoy?.categoria === 'TURNO' ? racha + 1 : 0;
    if (!hoy) return [];
    const avisos: Aviso[] = [];
    if (hoy.nocturno && !haceNoches) {
      avisos.push({ tipo: 'NOCHE', mensaje: `Turno de noche (${hoy.etiqueta}) a quien no hace noches` });
    }
    if (racha > reglas.maxDiasSeguidos) {
      avisos.push({ tipo: 'DIAS_SEGUIDOS', mensaje: `${racha}.º día seguido trabajando` });
    }
    const ayer = fila[i - 1];
    const descanso = ayer && avisoDeDescanso(ayer, hoy, sumarDias(primera, i), reglas.descansoMinimoHoras);
    if (descanso) avisos.push(descanso);
    return avisos;
  });
}
