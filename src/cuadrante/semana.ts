/** Una semana de turnos y lo que se ve de ella. Lo comparten la página ya generada y el navegador. */
import { CODIGOS, horario, type Clave } from './codigos.ts';
import { avisosDeFila, sumarDias } from './reglas.ts';

export interface Persona {
  nombre: string;
  haceNoches: boolean;
  /** Los días de antes: no se ven, pero cuentan para el descanso y para los días seguidos. */
  previos: Clave[];
  dias: Clave[];
  /** Los días de la semana (0 = lunes) que pidió esta persona. Se pintan de amarillo. */
  pedidos?: number[];
}

export interface Semana {
  /** El lunes, en formato AAAA-MM-DD. */
  lunes: string;
  gente: Persona[];
}

export interface CeldaVista {
  etiqueta: string;
  fondo: string;
  descripcion: string;
  avisos: string[];
}

const NOMBRES = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const LETRAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const AMARILLO = '#ffff00';

export function cabecera(lunes: string) {
  return NOMBRES.map((nombre, i) => {
    const numero = Number(sumarDias(lunes, i).slice(8));
    return { letra: LETRAS[i], numero, nombre: `${nombre} ${numero}`, finDeSemana: i > 4 };
  });
}

export function verFila(persona: Persona, lunes: string): CeldaVista[] {
  const antes = persona.previos.length;
  const fila = [...persona.previos, ...persona.dias].map((clave) => CODIGOS[clave]);
  const avisos = avisosDeFila(fila, sumarDias(lunes, -antes), persona.haceNoches).slice(antes);
  return persona.dias.map((clave, dia) => {
    const codigo = CODIGOS[clave];
    const pedido = persona.pedidos?.includes(dia) ?? false;
    return {
      etiqueta: codigo.etiqueta,
      fondo: pedido ? AMARILLO : codigo.fondo,
      descripcion: [codigo.nombre, horario(codigo) && `de ${horario(codigo)}`, pedido && 'día pedido']
        .filter(Boolean)
        .join(', '),
      avisos: (avisos[dia] ?? []).map((a) => a.mensaje),
    };
  });
}
