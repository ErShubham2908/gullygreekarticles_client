/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/app/**/*.{js,jsx,mdx}',
    './src/components/**/*.{js,jsx,mdx}',
    './src/context/**/*.{js,jsx,mdx}',
    './src/lib/**/*.{js,jsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-source-serif)', 'Georgia', 'serif'],
        display: ['var(--font-playfair)', 'Georgia', 'serif'],
      },
      colors: {
        ink: {
          DEFAULT: '#191919',
          muted: '#6B6B6B',
          soft: '#F9F8F5',
        },
        editorial: {
          accent: '#1A8917',
          'accent-dark': '#156D12',
          gold: '#C49102',
          border: '#E6E4DD',
        },
      },
      boxShadow: {
        editorial: '0 8px 30px rgba(25, 25, 25, 0.06)',
        'editorial-dark': '0 10px 34px rgba(0, 0, 0, 0.45)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        toastIn: {
          '0%': { opacity: '0', transform: 'translateX(110%) scale(0.94)' },
          '70%': { opacity: '1', transform: 'translateX(-6px) scale(1.01)' },
          '100%': { opacity: '1', transform: 'translateX(0) scale(1)' },
        },
        toastOut: {
          '0%': { opacity: '1', transform: 'translateX(0) scale(1)' },
          '100%': { opacity: '0', transform: 'translateX(110%) scale(0.92)' },
        },
        toastBar: {
          '0%': { transform: 'scaleX(1)' },
          '100%': { transform: 'scaleX(0)' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fadeIn 0.45s ease-out both',
        'float-slow': 'floatSlow 3.6s ease-in-out infinite',
        'slide-down': 'slideDown 0.35s cubic-bezier(0.22, 1, 0.36, 1) both',
        'scale-in': 'scaleIn 0.35s cubic-bezier(0.22, 1, 0.36, 1) both',
        'toast-in': 'toastIn 0.42s cubic-bezier(0.22, 1, 0.36, 1) both',
        'toast-out': 'toastOut 0.28s ease-in both',
        'toast-bar': 'toastBar linear forwards',
      },
    },
  },
  plugins: [],
};
