import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Cada proyecto es un archivo de src/contenido/proyectos. Con añadir uno, aparece en la portada. */
const proyectos = defineCollection({
  loader: glob({ base: './src/contenido/proyectos', pattern: '**/*.mdx' }),
  schema: ({ image }) => {
    const captura = z.object({ imagen: image(), alt: z.string() });
    return z.object({
      titulo: z.string(),
      /** Qué es, en una frase que entienda cualquiera. */
      subtitulo: z.string(),
      /** Para los buscadores y para la tarjeta que se ve al compartir el enlace. */
      descripcion: z.string().max(170),
      /** Posición en la portada. */
      orden: z.number(),
      /** Las tecnologías. Salen en la portada y en la ficha. */
      hechoCon: z.string(),
      /** Lo que se ve en la portada. Una captura vertical se presenta como un móvil. */
      portada: captura.extend({ texto: z.string() }),
      /** Los datos de un vistazo. */
      ficha: z.array(z.object({ campo: z.string(), valor: z.string() })),
      /** La captura que abre la página, si el proyecto se usa en un ordenador, con su recorte para el móvil. */
      escritorio: captura.extend({ recorte: image() }).optional(),
      /** Las capturas que la abren, si se usa en el móvil. */
      moviles: z.array(captura).default([]),
    });
  },
});

export const collections = { proyectos };
