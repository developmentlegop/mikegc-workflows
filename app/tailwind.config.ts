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
        // LegOp official brand colors from thelegop.com
        // Primary: Blue (#2563eb) | Dark: Navy (#121a3a) | Light: (#a9c0ff)
        legop: {
          50: '#eef2f8',
          100: '#e4eaf6',
          200: '#d3dbe8',
          300: '#b8c8e6',
          400: '#a9c0ff',
          500: '#2563eb',
          600: '#1d4ed8',
          700: '#1e40af',
          800: '#172456',
          900: '#121a3a',
          950: '#0e1c2b',
        },
        // Accent colors for UI elements
        accent: {
          50: '#eef2f8',
          100: '#e4eaf6',
          200: '#d3dbe8',
          300: '#b8c8e6',
          400: '#a9c0ff',
          500: '#2563eb',
          600: '#1d4ed8',
          700: '#1e40af',
          800: '#172456',
          900: '#121a3a',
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
