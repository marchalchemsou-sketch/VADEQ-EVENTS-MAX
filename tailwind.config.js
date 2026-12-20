/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        arabic: ['Cairo', 'sans-serif'],
        display: ['Rakkas', 'Cairo', 'serif'],
      },
      colors: {
        void: {
          DEFAULT: '#07060f',
          soft: '#0d0b1c',
          card: '#14112a',
          edge: '#221d42',
        },
        violet: {
          glow: '#a855f7',
          deep: '#6d28d9',
        },
        neon: {
          blue: '#38bdf8',
          gold: '#f5b942',
          danger: '#f43f5e',
          heal: '#34d399',
        },
      },
      boxShadow: {
        neon: '0 0 24px rgba(168,85,247,0.35)',
        gold: '0 0 24px rgba(245,185,66,0.3)',
        danger: '0 0 24px rgba(244,63,94,0.35)',
        inset: 'inset 0 1px 0 rgba(255,255,255,0.06)',
      },
      keyframes: {
        'pulse-glow': {
          '0%,100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.75', transform: 'scale(1.03)' },
        },
        'float-y': {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'scan-line': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        'tick-flash': {
          '0%': { color: '#f5b942', textShadow: '0 0 16px #f5b942' },
          '100%': { color: 'inherit', textShadow: 'none' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'rise-fade': {
          '0%': { opacity: '0', transform: 'translateY(6px) scale(0.9)' },
          '25%': { opacity: '1', transform: 'translateY(-6px) scale(1)' },
          '100%': { opacity: '0', transform: 'translateY(-40px) scale(1.05)' },
        },
        'boss-shake': {
          '0%,100%': { transform: 'translateX(0)' },
          '20%': { transform: 'translateX(-4px)' },
          '40%': { transform: 'translateX(4px)' },
          '60%': { transform: 'translateX(-3px)' },
          '80%': { transform: 'translateX(3px)' },
        },
      },
      animation: {
        'pulse-glow': 'pulse-glow 2.4s ease-in-out infinite',
        'float-y': 'float-y 4s ease-in-out infinite',
        'scan-line': 'scan-line 3.5s linear infinite',
        'tick-flash': 'tick-flash 0.5s ease-out',
        'slide-up': 'slide-up 0.45s ease-out both',
        'rise-fade': 'rise-fade 1.6s ease-out forwards',
        'boss-shake': 'boss-shake 0.5s ease-in-out',
      },
    },
  },
  plugins: [],
};
