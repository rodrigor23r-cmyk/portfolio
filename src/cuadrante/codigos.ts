/** Los códigos del cuadrante que usa esta web, con el horario y el color que tienen en la aplicación. */

export type Clave = 'M' | 'T' | 'N' | 'TN1' | 'TN3' | 'PB' | 'PA' | 'PF' | 'L' | 'V';

export interface Codigo {
  /** Lo que se lee en la celda. Hay tres «P», y solo se distinguen por el color. */
  etiqueta: string;
  nombre: string;
  categoria: 'TURNO' | 'LIBRE' | 'VACACIONES';
  fondo: string;
  /** Hora de entrada, en punto. */
  inicio?: number;
  horas?: number;
  nocturno?: boolean;
}

const turno = (etiqueta: string, nombre: string, inicio: number, resto: Partial<Codigo> = {}): Codigo => ({
  etiqueta,
  nombre,
  categoria: 'TURNO',
  fondo: '#ffffff',
  inicio,
  horas: 8,
  ...resto,
});

export const CODIGOS: Record<Clave, Codigo> = {
  M: turno('M', 'Mañana', 7),
  T: turno('T', 'Tarde', 15),
  N: turno('N', 'Noche', 23, { nocturno: true }),
  TN1: turno('TN1', 'Tarde-noche', 17, { nocturno: true }),
  TN3: turno('TN3', 'Tarde-noche', 19, { nocturno: true }),
  PB: turno('P', 'Partido', 10),
  PA: turno('P', 'Partido', 9, { fondo: '#00b0f0' }),
  PF: turno('P', 'Partido', 11, { fondo: '#ff00ff' }),
  L: { etiqueta: 'L', nombre: 'Libre', categoria: 'LIBRE', fondo: '#92d050' },
  V: { etiqueta: 'V', nombre: 'Vacaciones', categoria: 'VACACIONES', fondo: '#ffc000' },
};

/** «7 a 15 h», o nada si el código no es un turno. */
export function horario({ inicio, horas }: Codigo): string {
  return inicio === undefined || horas === undefined ? '' : `${inicio} a ${(inicio + horas) % 24} h`;
}
