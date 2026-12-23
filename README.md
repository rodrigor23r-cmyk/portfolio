# Portfolio

La web de Rodrigo Rivero: <https://rodrigor23r-cmyk.github.io/portfolio/>

Son páginas estáticas hechas con [Astro](https://astro.build), sin backend, sin cookies y sin analítica.

La tabla de turnos de la portada no es una captura. Aplica las mismas reglas que Cuadrante, una aplicación hecha en Java para un
hotel. Al trasladarlas a TypeScript se compararon con las originales, y no hubo ninguna diferencia:

- los avisos, en 60.000 filas de turnos al azar (415.132 avisos);
- el personal que falta, en 60.000 días al azar (127.997 faltas).

## Trabajar en ella

Hace falta Node 24.

```bash
npm ci
npm run dev      # abre la web en http://localhost:4321
npm test         # las reglas de los turnos y la del dinero
npm run check    # los tipos
npm run build    # deja la web terminada en dist/
```

| Qué | Dónde |
|---|---|
| Enlaces, correo y currículum | `src/datos.ts` |
| Textos de la portada | `src/pages/index.astro` |
| Textos de cada proyecto | `src/contenido/proyectos/` |
| Reglas de los turnos | `src/cuadrante/` |
| La semana que se puede tocar | `src/componentes/Semana.astro` y `Dia.astro` |
| Regla del medio céntimo | `src/gastos/saldo.ts` |
| Colores y letra | `src/estilos/base.css` |

Las reglas son funciones puras: las usan la página al construirse, el navegador al tocar la tabla y las pruebas.

## Añadir un proyecto

1. Copia `src/contenido/proyectos/gastos.mdx` con otro nombre. El nombre será su dirección: `facturacion.mdx` se verá en
   `/facturacion/`.
2. Cambia los datos de la cabecera. `orden` decide su sitio en la portada, y `portada`, lo que se ve allí.
3. Escribe el texto por apartados: `<Apartado titulo="El problema">` … `</Apartado>`.
4. Guarda las capturas en `src/assets/capturas/`, siempre con datos inventados.

El proyecto aparece solo en la portada. Si falta un dato, `npm run build` dice cuál.

## Publicar

Cada cambio que llega a `main` se prueba y se publica en GitHub Pages (`.github/workflows/publicar.yml`). Si una prueba falla, la web
publicada se queda como estaba.

Para usar un dominio propio, escríbelo en Settings → Pages y crea la variable `SITIO` (Settings → Secrets and variables → Actions →
Variables) con la dirección completa, por ejemplo `https://midominio.com`.

## Aspecto

Sigue a Angular Material: los colores, las medidas y la escala de letra son los de su tema «azure-blue».

- Letra: Google Sans, con licencia [OFL](src/assets/fuentes/LICENCIA-OFL.txt).
- Iconos: [Material Symbols](https://github.com/google/material-design-icons), con licencia Apache 2.0.
