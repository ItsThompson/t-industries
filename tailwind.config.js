import plugin from 'tailwindcss/plugin';
import { THEME_COLORS } from './src/lib/theme';

const palette = Object.entries(THEME_COLORS);

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{html,js,svelte,ts}'],
  theme: {
    extend: {
      colors: THEME_COLORS,
      fontFamily: {
        outfit: ['var(--font-body)']
      }
    }
  },
  plugins: [
    plugin(({ addBase }) => {
      const variables = palette.flatMap(([name, color]) => {
        const hex = Number.parseInt(color.slice(1), 16);
        const channels = [hex >> 16, (hex >> 8) & 255, hex & 255].join(',');
        return [[`--color-${name}`, color], [`--color-${name}-rgb`, channels]];
      });
      addBase({ ':root': Object.fromEntries(variables) });
    })
  ]
};
