/** La semana que se puede tocar, en el navegador. Las cuentas son las mismas que dibujaron la página (src/cuadrante). */
import type { Clave } from '../cuadrante/codigos.ts';
import { verAvisos, verReto } from '../cuadrante/mensajes.ts';
import { cabecera, verFila, type Semana } from '../cuadrante/semana.ts';
import { DiaTurnos } from './dia-turnos.ts';

/** Cuánto se mueve la casilla elegida con cada tecla: filas y días. */
const FLECHAS: Record<string, [number, number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
  Home: [0, -7],
  End: [0, 7],
};

class SemanaTurnos extends HTMLElement {
  /** La semana como estaba al llegar. */
  #antes!: Semana;
  /** La semana con los cambios. */
  #ahora!: Semana;
  /** El día con el hueco, si hay reto. */
  #reto?: number;
  #inicio!: [number, number];
  #fila = 0;
  #dia = 0;
  #celdas: HTMLTableCellElement[][] = [];
  #turnos: HTMLButtonElement[] = [];
  /** El día abierto hora a hora, si lo hay. */
  #abierto?: DiaTurnos;

  connectedCallback() {
    this.#antes = JSON.parse(this.dataset.semana!);
    this.#ahora = structuredClone(this.#antes);
    this.#reto = this.dataset.reto === undefined ? undefined : Number(this.dataset.reto);
    this.#inicio = this.dataset.elegida!.split(',').map(Number) as [number, number];
    [this.#fila, this.#dia] = this.#inicio;
    this.#celdas = [...this.querySelectorAll('tbody tr')].map((tr) => [...tr.querySelectorAll('td')]);
    this.#turnos = [...this.querySelectorAll<HTMLButtonElement>('[data-clave]')];
    this.#abierto = this.querySelector<DiaTurnos>('dia-turnos') ?? undefined;

    this.addEventListener('click', (e) => this.#alPulsar(e.target as Element));
    this.querySelector('tbody')!.addEventListener('keydown', (e) => this.#alTeclear(e));
  }

  #alPulsar(donde: Element) {
    const celda = donde.closest('td');
    const turno = donde.closest<HTMLElement>('[data-clave]');
    const cabeza = donde.closest<HTMLElement>('[data-abrir]');
    const pista = donde.closest<HTMLElement>('.pista');

    if (turno) this.#poner(turno.dataset.clave as Clave);
    else if (cabeza) this.#elegir(this.#fila, Number(cabeza.dataset.abrir));
    else if (pista) this.#elegir(Number(pista.dataset.fila), this.#dia, true);
    else if (donde.closest('.reponer')) this.#reponer();
    else if (celda) {
      const fila = this.#celdas.findIndex((celdas) => celdas.includes(celda));
      if (fila >= 0) this.#elegir(fila, this.#celdas[fila]!.indexOf(celda), true);
    }
  }

  /** Como en la aplicación: las flechas mueven y la letra del turno lo escribe. */
  #alTeclear(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const paso = FLECHAS[e.key];
    const turno = this.#turnos.find((b) => b.querySelector('b')!.textContent!.toLowerCase() === e.key.toLowerCase());
    if (!paso && !turno) return;
    e.preventDefault();
    if (turno) this.#poner(turno.dataset.clave as Clave);
    if (!paso) return;
    const dentro = (n: number, tope: number) => Math.max(0, Math.min(tope - 1, n));
    this.#elegir(dentro(this.#fila + paso[0], this.#celdas.length), dentro(this.#dia + paso[1], 7), true);
    this.#celda.scrollIntoView({ block: 'nearest' });
  }

  get #celda() {
    return this.#celdas[this.#fila]![this.#dia]!;
  }

  #elegir(fila: number, dia: number, conFoco = false) {
    this.#celda.tabIndex = -1;
    this.#celda.setAttribute('aria-selected', 'false');
    [this.#fila, this.#dia] = [fila, dia];
    this.#celda.tabIndex = 0;
    this.#celda.setAttribute('aria-selected', 'true');
    // Sin mover la página: en el móvil se puede elegir desde las barras, que quedan debajo de la tabla.
    if (conFoco) this.#celda.focus({ preventScroll: true });
    this.querySelectorAll('[data-abrir]').forEach((b, d) => b.setAttribute('aria-pressed', String(d === dia)));
    this.#pintarMando();
    this.#abierto?.pintar(this.#ahora, dia, fila);
  }

  #poner(clave: Clave) {
    const antes = this.#antes.gente[this.#fila]!;
    const persona = this.#ahora.gente[this.#fila]!;
    if (persona.dias[this.#dia] === clave) return;
    persona.dias[this.#dia] = clave;
    // Un día pedido deja de ser amarillo si se cambia, y vuelve a serlo si se deja como estaba.
    persona.pedidos = antes.pedidos?.filter((d) => persona.dias[d] === antes.dias[d]);
    this.#pintar();
  }

  #reponer() {
    this.#ahora = structuredClone(this.#antes);
    this.#elegir(...this.#inicio, true);
    this.#pintar();
  }

  #pintar() {
    let cambios = 0;
    this.#ahora.gente.forEach((persona, f) => {
      verFila(persona, this.#ahora.lunes).forEach(({ etiqueta, fondo, descripcion, avisos }, d) => {
        const celda = this.#celdas[f]![d]!;
        celda.style.setProperty('--fondo', fondo);
        celda.classList.toggle('aviso', avisos.length > 0);
        celda.firstElementChild!.textContent = etiqueta;
        celda.lastElementChild!.textContent = [descripcion, ...avisos].join('. ');
        if (persona.dias[d] !== this.#antes.gente[f]!.dias[d]) cambios++;
      });
    });
    this.#pintarMando();
    this.#abierto?.pintar(this.#ahora, this.#dia, this.#fila);

    const mensajes = this.#reto === undefined ? verAvisos(this.#ahora) : verReto(this.#antes, this.#ahora, this.#reto);
    this.querySelector('.mensajes ul')!.replaceChildren(
      ...mensajes.map(({ tipo, texto }) => {
        const li = document.createElement('li');
        li.className = tipo;
        li.textContent = texto;
        return li;
      }),
    );
    this.querySelector<HTMLElement>('.reponer')!.hidden = cambios === 0;
  }

  /** De quién es la casilla elegida y qué turno tiene. */
  #pintarMando() {
    const { nombre, dias } = this.#ahora.gente[this.#fila]!;
    const dia = cabecera(this.#ahora.lunes)[this.#dia]!.nombre;
    this.querySelector('.cual')!.textContent = `${nombre}, ${dia}`;
    this.querySelector('.turnos')!.setAttribute('aria-label', `Turno de ${nombre} el ${dia}`);
    for (const b of this.#turnos) b.setAttribute('aria-pressed', String(b.dataset.clave === dias[this.#dia]));
  }
}

customElements.define('semana-turnos', SemanaTurnos);
