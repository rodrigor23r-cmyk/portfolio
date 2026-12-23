/** Una ruta interna, con el prefijo que toque: en GitHub Pages la web puede vivir en /portfolio/. */
export function ruta(camino = '/'): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}${camino.startsWith('/') ? camino : `/${camino}`}`;
}
