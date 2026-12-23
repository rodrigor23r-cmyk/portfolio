/** El día abierto, en el navegador: mueve las barras y vuelve a contar a la gente. Lo maneja <semana-turnos>. */
import { verDia } from '../cuadrante/dia.ts';
import type { Semana } from '../cuadrante/semana.ts';

function trozo(clase: string, texto: string, medidas: Record<string, number> = {}): HTMLSpanElement {
  const span = document.createElement('span');
  span.className = clase;
  span.textContent = texto;
  for (const [nombre, valor] of Object.entries(medidas)) span.style.setProperty(`--${nombre}`, String(valor));
  return span;
}

export class DiaTurnos extends HTMLElement {
  pintar(semana: Semana, dia: number, fila: number) {
    const { nombre, pistas, huecos, franjas, enPalabras } = verDia(semana, dia);
    this.querySelector('.titulo')!.textContent = `${nombre}, hora a hora`;
    this.querySelector('.en-palabras')!.textContent = enPalabras;

    this.querySelectorAll('.pista').forEach((pista, f) => {
      const { tramo, texto } = pistas[f]!;
      const barra = pista.querySelector<HTMLElement>('.barra')!;
      pista.classList.toggle('elegida', f === fila);
      pista.classList.toggle('libre', !tramo);
      pista.querySelector('.nota')!.textContent = tramo ? '' : texto;
      if (!tramo) return; // la barra se queda donde estaba y se desvanece
      barra.textContent = texto;
      barra.style.setProperty('--d', String(tramo.desde));
      barra.style.setProperty('--h', String(tramo.horas));
    });

    const porCubrir = huecos.map(({ desde, horas, cuantas, que }) => {
      const hueco = trozo('hueco', cuantas, { d: desde, h: horas });
      hueco.append(trozo('largo', `\u00a0${que}`));
      return hueco;
    });
    if (porCubrir.length === 0) porCubrir.push(trozo('completo', 'Llega a los mínimos'));
    this.querySelector('.por-cubrir .via')!.replaceChildren(...porCubrir);

    const gente = this.querySelector<HTMLElement>('.gente .via')!;
    gente.style.setProperty('--tope', String(Math.max(4, ...franjas.map((f) => f.personas))));
    gente.replaceChildren(
      ...franjas.map(({ desde, horas, personas }) => {
        const franja = trozo('franja', '', { d: desde, h: horas, n: personas });
        const cuantas = document.createElement('b');
        cuantas.textContent = String(personas);
        franja.append(cuantas);
        return franja;
      }),
    );
  }
}

customElements.define('dia-turnos', DiaTurnos);
