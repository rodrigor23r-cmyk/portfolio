/** Las dos semanas que se pueden tocar en la web. Personas y turnos son inventados. */
import type { Semana } from './semana.ts';

/** El día con el hueco en la semana de la portada, contando desde el lunes. */
export const SABADO = 5;

/** La semana de la portada: el sábado por la mañana hay una persona y hacen falta dos. */
export const SEMANA_CON_HUECO: Semana = {
  lunes: '2027-01-11',
  gente: [
    { nombre: 'Olga', haceNoches: false, previos: ['M', 'M', 'M', 'M', 'M', 'L', 'L'], dias: ['M', 'M', 'M', 'M', 'L', 'L', 'T'], pedidos: [4, 5] },
    { nombre: 'Bruno', haceNoches: false, previos: ['M', 'M', 'M', 'L', 'L', 'T', 'T'], dias: ['T', 'L', 'T', 'T', 'T', 'T', 'L'] },
    { nombre: 'Irene', haceNoches: false, previos: ['T', 'T', 'T', 'T', 'T', 'T', 'L'], dias: ['L', 'L', 'M', 'M', 'M', 'M', 'M'] },
    { nombre: 'Tomás', haceNoches: false, previos: ['L', 'L', 'M', 'M', 'M', 'M', 'M'], dias: ['L', 'T', 'T', 'T', 'T', 'T', 'L'] },
    { nombre: 'Candela', haceNoches: false, previos: ['T', 'T', 'T', 'T', 'L', 'L', 'V'], dias: ['V', 'V', 'V', 'V', 'V', 'V', 'V'] },
    { nombre: 'Rubén', haceNoches: false, previos: ['T', 'T', 'L', 'L', 'M', 'M', 'M'], dias: ['M', 'M', 'L', 'L', 'M', 'PB', 'M'] },
    { nombre: 'Noa', haceNoches: true, previos: ['N', 'N', 'N', 'L', 'L', 'T', 'T'], dias: ['T', 'T', 'L', 'L', 'N', 'N', 'N'] },
    { nombre: 'Simón', haceNoches: true, previos: ['N', 'N', 'N', 'N', 'N', 'L', 'L'], dias: ['N', 'N', 'N', 'N', 'L', 'L', 'T'] },
  ],
};

/** La semana de 2027 en que se adelanta el reloj: la madrugada del domingo 28 de marzo dura una hora menos. */
export const SEMANA_CAMBIO_DE_HORA: Semana = {
  lunes: '2027-03-22',
  gente: [
    { nombre: 'Irene', haceNoches: false, previos: ['M', 'M', 'M', 'M', 'M', 'L', 'L'], dias: ['L', 'M', 'T', 'PF', 'T', 'T', 'PF'] },
    { nombre: 'Bruno', haceNoches: false, previos: ['T', 'T', 'L', 'L', 'M', 'M', 'M'], dias: ['M', 'M', 'L', 'L', 'M', 'M', 'M'] },
  ],
};
