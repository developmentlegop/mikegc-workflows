import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // LegOp official brand colors from Keneth's assets
        // Blue: #2563EB | Navy: #0F1E33 | Light Blue: #8DBBFF
        legop: {
          50: '#f0f6ff',
          100: '#e0edff',
          200: '#c7ddff',
          300: '#8DBBFF',  // Official light blue
          400: '#5a9aff',
          500: '#2563EB',  // Official primary blue
          600: '#1d4fd8',
          700: '#1a3fb0',
          800: '#1a3590',
          900: '#0F1E33',  // Official navy
          950: '#0a1424',
        },
        // Alias for convenience
        accent: {
          light: '#8DBBFF',
          DEFAULT: '#2563EB',
          dark: '#0F1E33',
        },
      },
      fontFamily: {
        sans: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
