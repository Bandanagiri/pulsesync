/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      fontFamily: {
        outfit: ['Outfit', 'sans-serif'],
        serif: ['Instrument Serif', 'serif'],
        mono: ['Fira Code', 'monospace'],
      },
      colors: {
        obs: {
          DEFAULT: '#04040f',
          1: '#070714',
          2: '#0c0c1e',
          3: '#111128',
          4: '#181834',
          5: '#20203f',
        },
        brand: {
          DEFAULT: '#6366f1',
          light: '#a5b4fc',
          dark: '#4338ca',
        },
      },
      animation: {
        'fade-up': 'fadeUp .45s cubic-bezier(.22,1,.36,1) both',
        'scale-in': 'scaleIn .35s cubic-bezier(.22,1,.36,1) both',
        'glow': 'glow 3s ease infinite',
        'float': 'float 4s ease-in-out infinite',
        'scanline': 'scanline 8s linear infinite',
        'pulse-soft': 'pulseSoft 2s ease infinite',
      },
      keyframes: {
        fadeUp: { from: { opacity: '0', transform: 'translateY(20px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        scaleIn: { from: { opacity: '0', transform: 'scale(.94)' }, to: { opacity: '1', transform: 'scale(1)' } },
        glow: { '0%,100%': { boxShadow: '0 0 20px rgba(99,102,241,.2)' }, '50%': { boxShadow: '0 0 50px rgba(99,102,241,.55)' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
        scanline: { '0%': { top: '-200px' }, '100%': { top: '110%' } },
        pulseSoft: { '0%,100%': { opacity: '1' }, '50%': { opacity: '.4' } },
      },
      backdropBlur: { xs: '2px' },
    },
  },
  plugins: [],
}
