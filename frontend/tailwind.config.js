// frontend/tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Font families
      fontFamily: {
        inter: ['Inter', 'sans-serif'],
        sans: ['Work Sans', 'system-ui', 'sans-serif'],
      },
      // Custom colors
      colors: {
        'bybit-primary': '#1A202C',
        'bybit-secondary': '#2D3748',
        'bybit-accent': '#F6B33F',
        'bybit-text-light': '#E2E8F0',
        'bybit-text-dark': '#A0AEC0',
        'bybit-green': '#48BB78',
        'bybit-red': '#F56565',
        'bybit-border': '#4A5568',
      },
      // Custom animations
      animation: {
        'fade-in': 'fade-in 200ms ease-out forwards',
        'fade-out': 'fade-out 200ms ease-out forwards',
        'slide-in-right': 'slide-in-right 300ms ease-out forwards',
        'slide-in-left': 'slide-in-left 300ms ease-out forwards',
        'slide-in-up': 'slide-in-up 300ms ease-out forwards',
        'scale-in': 'scale-in 200ms ease-out forwards',
        'shimmer': 'shimmer 1.5s infinite',
        'enter': 'enter 200ms ease-out forwards',
        'leave': 'leave 200ms ease-out forwards',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-out': {
          '0%': { opacity: '1', transform: 'translateY(0)' },
          '100%': { opacity: '0', transform: 'translateY(4px)' },
        },
        'slide-in-right': {
          '0%': { opacity: '0', transform: 'translateX(100%)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'slide-in-left': {
          '0%': { opacity: '0', transform: 'translateX(-100%)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'slide-in-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'shimmer': {
          '100%': { transform: 'translateX(100%)' },
        },
        'enter': {
          '0%': { opacity: '0', transform: 'translateX(100%)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'leave': {
          '0%': { opacity: '1', transform: 'translateX(0)' },
          '100%': { opacity: '0', transform: 'translateX(100%)' },
        },
      },
      // Spacing for touch-friendly targets
      spacing: {
        '11': '2.75rem', // 44px - minimum touch target
      },
      // Min height for touch targets
      minHeight: {
        'touch': '44px',
      },
      minWidth: {
        'touch': '44px',
      },
      // Border radius inherit utility
      borderRadius: {
        'inherit': 'inherit',
      },
      // Backdrop blur
      backdropBlur: {
        'xs': '2px',
      },
    },
    // Custom screens for better responsive design
    screens: {
      'xs': '480px',
      'sm': '640px',
      'md': '768px',
      'lg': '1024px',
      'xl': '1280px',
      '2xl': '1536px',
    },
  },
  plugins: [],
}
