import type { Config } from 'tailwindcss';

// The app is a night house. Brand colours come from CSS variables so a tenant (or a local override) re-skins it at runtime:
// the primary lights the roof and the buttons, the tenant's dark colour tints the night. The lamps are semantic and fixed.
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
        'on-brand': v('--on-brand'),
        glow: v('--glow'),
        night: { DEFAULT: v('--night'), 2: v('--night-2'), 3: v('--night-3'), 4: v('--night-4') },
        // Text on the night: cream for reading, two quieter steps (both AA on every night surface).
        cream: { DEFAULT: '#EFE8DA', soft: '#D6CCBE' },
        mute: '#ADA091',
        edge: 'rgb(239 232 218 / 0.16)',
        lamp: { high: '#FF6A2B', mid: '#F3B35B', low: '#9C8A76', favor: '#8FD3B0', off: '#3A2E27' },
        // Paper colours, used only by the printed / exported expediente.
        paper: '#FBF7EE',
        walnut: '#231915',
        redline: '#C93D17',
        accent: v('--accent'),
      },
      fontFamily: {
        sans: ['var(--font-haus)', 'Instrument Sans', 'Helvetica Neue', 'Arial', 'sans-serif'],
        display: ['var(--font-casa)', 'var(--font-haus)', 'Helvetica Neue', 'Arial', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      maxWidth: { wrap: '1440px' },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};

export default config;
