/** Lo que la web cuenta de una semana: las reglas que se rompen y, en el reto de la portada, cómo ha ido. */
import { CODIGOS, type Clave } from './codigos.ts';
import { faltas } from './cobertura.ts';
import { faltan, personas } from './dia.ts';
import { cabecera, verFila, type Semana } from './semana.ts';

export interface Mensaje {
  tipo: 'consejo' | 'hecho' | 'falta' | 'aviso';
  texto: string;
}

const MOMENTO: Partial<Record<Clave, string>> = { M: 'mañana', T: 'tarde', N: 'noche' };

const aviso = (texto: string): Mensaje => ({ tipo: 'aviso', texto });

function reglasRotas(semana: Semana): Mensaje[] {
  const dias = cabecera(semana.lunes);
  return semana.gente.flatMap((persona) =>
    verFila(persona, semana.lunes).flatMap(({ avisos }, d) =>
      avisos.map((a) => aviso(`${persona.nombre}, ${dias[d]!.nombre}: ${a.charAt(0).toLowerCase()}${a.slice(1)}.`)),
    ),
  );
}

/** Los avisos de una semana, tal y como está. */
export function verAvisos(semana: Semana): Mensaje[] {
  const avisos = reglasRotas(semana);
  return avisos.length > 0 ? avisos : [{ tipo: 'hecho', texto: 'Sin avisos esta semana.' }];
}

/**
 * El reto: cubrir el hueco de un día. Dice lo que falta, las reglas que se rompen y lo que le cuesta a cada persona.
 *
 * @param antes  la semana con el hueco
 * @param ahora  la semana con los cambios de quien juega
 * @param reto   el día con el hueco, contando desde el lunes
 */
export function verReto(antes: Semana, ahora: Semana, reto: number): Mensaje[] {
  const dias = cabecera(ahora.lunes);
  const dia = dias[reto]!.nombre.split(' ')[0]!;
  const cambios = ahora.gente.flatMap((persona, f) =>
    persona.dias.flatMap((clave, d) => {
      const original = antes.gente[f]!;
      return clave === original.dias[d] ? [] : [{ persona: original, clave, d }];
    }),
  );
  if (cambios.length === 0) {
    return [{ tipo: 'consejo', texto: `Elige a alguien en la columna del ${dia} y cámbiale el turno.` }];
  }

  const sinCubrir: Mensaje[] = dias.flatMap(({ nombre }, d) =>
    faltas(ahora.gente.map((p) => p.dias[d]!)).map(({ clave, hay, minimo }) => {
      const n = minimo - hay;
      return { tipo: 'falta' as const, texto: `${faltan(n)} ${personas(n)} de ${MOMENTO[clave]} el ${nombre}.` };
    }),
  );
  const costes = cambios.flatMap(({ persona, clave, d }) => {
    const tenia = persona.dias[d]!;
    if (CODIGOS[clave].categoria !== 'TURNO' || CODIGOS[tenia].categoria === 'TURNO') return [];
    if (persona.pedidos?.includes(d)) return [aviso(`${persona.nombre} había pedido librar ese día.`)];
    if (tenia === 'V') return [aviso(`${persona.nombre} está de vacaciones.`)];
    return [aviso(`${persona.nombre} pierde un día libre.`)];
  });
  const problemas = [...sinCubrir, ...reglasRotas(ahora), ...costes];
  if (problemas.length === 0) {
    return [
      { tipo: 'hecho', texto: `El ${dia} ya está cubierto. Nadie descansa menos de 12 horas ni pierde un día libre.` },
    ];
  }
  const cubierto: Mensaje[] = sinCubrir.length === 0 ? [{ tipo: 'hecho', texto: `El ${dia} ya está cubierto.` }] : [];
  return [...cubierto, ...problemas].slice(0, 3);
}
