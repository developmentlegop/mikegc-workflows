import type { Config } from 'tailwindcss';

// Brand colours come from CSS variables so a tenant (or a local override) can re-skin the app at runtime.
const v = (name: string) => `rgb(var(${name}) / <alpha-value>)`;

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './lib/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: v('--brand-50'), 100: v('--brand-100'), 200: v('--brand-200'), 300: v('--brand-300'), 400: v('--brand-400'),
          500: v('--brand-500'), 600: v('--brand-600'), 700: v('--brand-700'),
        },
        ink: {
          50: v('--ink-50'), 100: v('--ink-100'), 200: v('--ink-200'), 300: v('--ink-300'), 400: v('--ink-400'), 500: v('--ink-500'),
          600: v('--ink-600'), 700: v('--ink-700'), 800: v('--ink-800'), 900: v('--ink-900'), 950: v('--ink-950'),
        },
        accent: v('--accent'),
        paper: '#F3F6FB',
      },
      fontFamily: {
        sans: ['var(--font-poppins)', 'Poppins', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      letterSpacing: { tightish: '-0.02em' },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};

export default config;
