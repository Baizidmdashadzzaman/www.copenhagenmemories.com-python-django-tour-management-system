/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fdf3f2',
          100: '#fbe4e1',
          200: '#f7ccc8',
          300: '#f0a7a0',
          400: '#e5776d',
          500: '#CF3425', // Copenhagen Memories Red
          600: '#b8271a',
          700: '#9b1e13',
          800: '#7f1b13',
          900: '#691b14',
          DEFAULT: '#CF3425',
        },
        moss: {
          50: '#f6f8ed',
          100: '#ebf0d7',
          200: '#d9e3b2',
          300: '#c2d286',
          400: '#adbf5e',
          500: '#98AA30', // Copenhagen Memories Olive/Moss secondary
          600: '#788823',
          700: '#5c691f',
          DEFAULT: '#98AA30',
        },
        surface: {
          50: '#FAFAF9',
          100: '#F5F5F4',
          200: '#E7E5E4',
          300: '#D6D3D1',
          dark: '#0F172A',
        }
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'mobile-tab': '0 10px 30px -5px rgba(15, 23, 42, 0.14), 0 4px 12px -2px rgba(15, 23, 42, 0.06)',
        'sheet': '0 -10px 40px -10px rgba(0, 0, 0, 0.18)',
        'card-soft': '0 4px 18px -2px rgba(15, 23, 42, 0.06), 0 2px 6px -1px rgba(15, 23, 42, 0.03)',
        'brand-glow': '0 8px 20px -4px rgba(207, 52, 37, 0.42)',
      },
      animation: {
        'shimmer': 'shimmer 1.8s infinite linear',
        'sheet-up': 'sheetUp 0.32s cubic-bezier(0.16, 1, 0.3, 1)',
        'fade-in': 'fadeIn 0.25s ease-out',
        'card-enter': 'cardEnter 0.42s cubic-bezier(0.16, 1, 0.3, 1) both',
        'nav-pop': 'navPop 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
        'float': 'floatSlow 3.4s ease-in-out infinite',
        'ken-burns': 'kenBurns 9s ease-out forwards',
        'pulse-subtle': 'pulseSubtle 2s infinite ease-in-out',
      },
      keyframes: {
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        sheetUp: {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        cardEnter: {
          '0%': { opacity: '0', transform: 'translateY(14px) scale(0.98)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        navPop: {
          '0%': { transform: 'scale(0.85)' },
          '60%': { transform: 'scale(1.12)' },
          '100%': { transform: 'scale(1)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-4px)' },
        },
        kenBurns: {
          '0%': { transform: 'scale(1)' },
          '100%': { transform: 'scale(1.07)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        }
      }
    },
  },
  plugins: [],
};
