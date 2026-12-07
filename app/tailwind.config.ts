import type { Config } from 'tailwindcss';

// Layout utilities only. Colours, shapes and type come from haus-ui.css (Mau's design file, v2),
// whose CSS variables carry the workspace theme.
const v = (name: string) => `var(${name})`;

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './lib/**/*.{js,ts,jsx,tsx,mdx}'],
  corePlugins: { preflight: true },
  theme: {
    extend: {
      colors: {
        brand: v('--brand'), 'brand-soft': v('--brand-soft'), 'brand-strong': v('--brand-strong'),
        ink: v('--ink'), 'ink-2': v('--ink-2'), muted: v('--muted'), line: v('--line'), 'line-soft': v('--line-soft'),
        surface: v('--surface'), 'surface-2': v('--surface-2'), card: v('--card'),
      },
      fontFamily: { sans: ['var(--font-haus)', 'Instrument Sans', 'Helvetica Neue', 'Arial', 'sans-serif'] },
    },
  },
  plugins: [],
};

export default config;
