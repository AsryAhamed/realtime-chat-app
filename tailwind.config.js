/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#4f46e5',
        secondary: '#6366f1',
        bgDark: '#0f172a',
        bgLight: '#f9fafb',
        muted: '#9ca3af',
      },
      borderRadius: { xl: '12px' },
      boxShadow: { 
        soft: '0 4px 20px rgba(0,0,0,0.15)',
        glow: '0 0 20px rgba(79, 70, 229, 0.4)'
      },
      keyframes: {
        typing: { 
          '0%, 60%, 100%': { transform: 'translateY(0)' }, 
          '30%': { transform: 'translateY(-4px)' } 
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        slideIn: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0)' }
        }
      },
      animation: { 
        typing: 'typing 1s infinite',
        fadeIn: 'fadeIn 0.3s ease-out',
        slideIn: 'slideIn 0.3s ease-out'
      },
    },
  },
  plugins: [],
}