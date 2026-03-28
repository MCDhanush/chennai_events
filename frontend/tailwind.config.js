/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#e8f0fe',
          100: '#c5d8fc',
          200: '#9ebef9',
          300: '#74a3f5',
          400: '#4d8bf0',
          500: '#2563eb',
          600: '#1d54d4',
          700: '#1544bc',
          800: '#0e35a3',
          900: '#0a2580',
        },
        navy: {
          50:  '#e6eaf0',
          100: '#bfc9d9',
          200: '#94a7c1',
          300: '#6885a8',
          400: '#436b95',
          500: '#1e3a5f',
          600: '#193356',
          700: '#132b4c',
          800: '#0d2341',
          900: '#0a1628',
        },
        accent: '#f59e0b',
      },
      fontFamily: {
        sans: ['DM Sans', 'ui-sans-serif', 'system-ui'],
        display: ['DM Serif Display', 'Georgia', 'serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'hero-pattern': "url('/hero-bg.jpg')",
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'fade-in': 'fadeIn 0.8s ease-out forwards',
        'slide-up': 'slideUp 0.8s ease-out forwards',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(30px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
