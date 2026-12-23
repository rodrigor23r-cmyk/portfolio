/** Un día abierto hora a hora: la barra de cada persona, lo que falta y cuánta gente hay. */
import { CODIGOS, horario } from './codigos.ts';
import { faltas, franjas, INICIO_EJE, tramo, type Franja, type Tramo } from './cobertura.ts';
import { cabecera, type Semana } from './semana.ts';

export interface Pista {
  nombre: string;
  tramo: Tramo | undefined;
  /** «7 a 15 h», o por qué no trabaja ese día. */
  texto: string;
}

export interface Hueco extends Tramo {
  /** «Falta 1» */
  cuantas: string;
  /** «persona» */
  que: string;
}

export interface Dia {
  nombre: string;
  pistas: Pista[];
  huecos: Hueco[];
  franjas: Franja[];
  /** La gente que hay a cada hora, en palabras, para quien no ve el dibujo. */
  enPalabras: string;
}

export const faltan = (n: number) => `${n === 1 ? 'Falta' : 'Faltan'} ${n}`;
export const personas = (n: number) => (n === 1 ? 'persona' : 'personas');

export function verDia(semana: Semana, dia: number): Dia {
  const claves = semana.gente.map((p) => p.dias[dia]!);
  const { nombre } = cabecera(semana.lunes)[dia]!;
  const reloj = (hora: number) => (hora + INICIO_EJE) % 24;
  const porFranja = franjas(claves);
  return {
    nombre,
    pistas: semana.gente.map((persona, i) => {
      const codigo = CODIGOS[claves[i]!];
      const porQue = persona.pedidos?.includes(dia) ? `${codigo.nombre}, lo pidió` : codigo.nombre;
      return { nombre: persona.nombre, tramo: tramo(claves[i]!), texto: horario(codigo) || porQue };
    }),
    huecos: faltas(claves).map(({ clave, hay, minimo }) => ({
      ...tramo(clave)!,
      cuantas: faltan(minimo - hay),
      que: personas(minimo - hay),
    })),
    franjas: porFranja,
    enPalabras: `Personas en recepción el ${nombre}: ${porFranja
      .map((f) => `${f.personas} de ${reloj(f.desde)} a ${reloj(f.desde + f.horas)} h`)
      .join(', ')}.`,
  };
}
