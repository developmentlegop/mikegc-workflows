import type { Config } from 'tailwindcss';

// Brand colours come from CSS variables so a tenant (or a local override) can re-skin the app at runtime.
// The warm surfaces (linen, paper, rules) are HAUS's own and stay put under any tenant.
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
        ink: {
          50: v('--ink-50'), 100: v('--ink-100'), 200: v('--ink-200'), 300: v('--ink-300'), 400: v('--ink-400'), 500: v('--ink-500'),
          600: v('--ink-600'), 700: v('--ink-700'), 800: v('--ink-800'), 900: v('--ink-900'), 950: v('--ink-950'),
        },
        accent: v('--accent'),
        linen: '#EDE7DA',
        paper: '#F6F2EA',
        line: '#CDBFAE',
        rule: '#E2D9CA',
        sand: '#D9CFC0',
        clay: { DEFAULT: '#C4875A', soft: '#E3BE9C' },
        mint: { DEFAULT: '#86D3A3', deep: '#6FBF8E' },
        sky: '#A8CBE3',
        signal: { DEFAULT: '#F0592A', deep: '#B8401A' },
        alarm: '#D7263D',
        body: '#4A3A30',
        muted: '#6A5A4E',
        night: '#161616',
      },
      fontFamily: {
        sans: ['var(--font-haus)', 'Instrument Sans', 'Helvetica Neue', 'Arial', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      // HAUS draws panels with square corners; only pills and buttons are round.
      borderRadius: { lg: '2px', xl: '2px', '2xl': '2px' },
      letterSpacing: { tightish: '-0.018em' },
      maxWidth: { wrap: '1360px' },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};

export default config;
