/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // لون واحد أساسي (أكسنت) — يُستخدم للفعل الأساسي فقط
        primary: {
          DEFAULT: '#C08B3E',
          50: '#FAF5EC',
          100: '#F2E7D2',
          200: '#E5CFA8',
          300: '#D5B27C',
          400: '#C99B57',
          500: '#C08B3E',
          600: '#A8752F',
          700: '#8A5D26',
          800: '#6B4720',
          900: '#4A3116',
        },
        // قاعدة محايدة هادية
        dark: {
          DEFAULT: '#0B0B0C',
          50: '#141416',
          100: '#1C1C1F',
          200: '#232327',
          300: '#0E0E10',
          400: '#08080A',
        },
        ink: {
          DEFAULT: '#EDEAE5',
          muted: '#9C978F',
          faint: '#6E6A64',
        },
        gold: {
          DEFAULT: '#C08B3E',
          light: '#D5B27C',
          dark: '#A8752F',
        },
      },
      fontFamily: {
        arabic: ['Cairo', 'system-ui', 'sans-serif'],
        display: ['Amiri', 'Cairo', 'serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'float': 'float 3s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      boxShadow: {
        purple: '0 1px 2px rgba(0,0,0,0.4)',
        'purple-lg': '0 18px 48px rgba(0,0,0,0.45)',
        card: '0 1px 2px rgba(0,0,0,0.35)',
        'card-hover': '0 18px 40px rgba(0,0,0,0.5)',
      },
    },
  },
  plugins: [],
}
