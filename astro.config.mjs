// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import mdx from '@astrojs/mdx';

/*
 * La dirección de la web. En GitHub Pages depende del nombre del repositorio, así que se deduce de él:
 * si el repositorio cambia de nombre, no hay que tocar nada.
 * Con dominio propio, basta con definir SITIO=https://midominio.com al construir.
 */
const [cuenta, repositorio] = (process.env.GITHUB_REPOSITORY ?? '').split('/');
const paginas = cuenta ? `https://${cuenta.toLowerCase()}.github.io` : 'http://localhost:4321';
const enLaRaiz = Boolean(process.env.SITIO) || !repositorio || repositorio.toLowerCase().endsWith('.github.io');

export default defineConfig({
  site: process.env.SITIO || paginas,
  base: enLaRaiz ? '/' : `/${repositorio}`,
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  // Conserva el espacio entre dos elementos escritos en líneas distintas.
  compressHTML: true,
  integrations: [mdx()],
  // Los colores del código están en src/estilos/base.css.
  markdown: { shikiConfig: { theme: 'css-variables' } },
  fonts: [
    {
      // Una sola fuente variable en peso, servida desde la propia web.
      provider: fontProviders.local(),
      name: 'Google Sans',
      cssVariable: '--font-google-sans',
      fallbacks: ['Roboto', 'Arial', 'sans-serif'],
      options: {
        variants: [{ src: ['./src/assets/fuentes/google-sans.woff2'], weight: '400 700', style: 'normal' }],
      },
    },
  ],
});
