/** @type {import('tailwindcss').Config} */
// Paleta de marca Tero, alineada con tero-web/src/styles/global.css y con los
// tokens del panel web (platform-web/src/shared/theme/tokens.css).
// Regla de marca: `clay` (rojo) es SIEMPRE alerta/estado, nunca decorativo.
module.exports = {
  content: ['./App.tsx', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Verde tero (Vanellus chilensis) — color principal de marca.
        brand: {
          50: '#eef7f2',
          100: '#d3ebe0',
          200: '#a8d7c1',
          300: '#75bb9c',
          400: '#3f9a74',
          500: '#2a8060',
          600: '#1f6c4e', // base
          700: '#1a5741',
          800: '#174635',
          900: '#123a2d',
          950: '#082019',
        },
        // Arcilla/rojo — SOLO alerta y estados (daño, error, pendiente).
        clay: {
          50: '#fbece9',
          100: '#f7d5cf',
          200: '#efb1a6',
          400: '#d9694f',
          500: '#c44e35',
          600: '#a3312a',
          700: '#832722',
        },
        // Bronce — estado intermedio (en curso, observado, advertencia).
        bronze: {
          50: '#faf1de',
          100: '#f4e0b4',
          400: '#c58a3d',
          500: '#a9722c',
          600: '#8a5a10',
        },
        // Neutros levemente verdosos.
        ink: {
          50: '#f4f7f5',
          100: '#e7ece9',
          200: '#cdd8d2',
          300: '#a9b5af',
          400: '#7d8a84',
          500: '#5a655f',
          600: '#434c47',
          700: '#333b37',
          800: '#1f2622',
          900: '#131a16',
        },
      },
    },
  },
  plugins: [],
};
