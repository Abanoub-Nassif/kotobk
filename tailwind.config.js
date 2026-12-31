/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // ===== الباليت الواحدة (نفس قيم :root في globals.css — لازم يفضلوا متطابقين) =====
      colors: {
        primary: {
          DEFAULT: '#1F8FE0',
          50: '#F3F9FE',
          100: '#E4F0FB',
          200: '#C6E2F7',
          300: '#9BCDF2',
          400: '#5FB2EA',
          500: '#1F8FE0',
          600: '#1677BF',
          700: '#125F99',
          800: '#0F4A78',
          900: '#10263A',
        },
        dark: {
          DEFAULT: '#FFFFFF',
          50: '#F3F9FE',
          100: '#E4F0FB',
          200: '#D8E8F6',
          300: '#FAFCFE',
          400: '#FFFFFF',
        },
        ink: {
          DEFAULT: '#1D1D1F',
          muted: '#515154',
          faint: '#35526B',
        },
        gold: {
          DEFAULT: '#1F8FE0',
          light: '#5FB2EA',
          dark: '#1677BF',
        },
      },
      fontFamily: {
        arabic: ['Cairo', 'system-ui', 'sans-serif'],
        display: ['Tajawal', 'Cairo', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        purple: '0 1px 2px rgba(0,0,0,0.04)',
        'purple-lg': '0 12px 32px rgba(0,0,0,0.10)',
        card: '0 1px 3px rgba(0,0,0,0.06)',
        'card-hover': '0 12px 28px rgba(0,0,0,0.10)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        shimmer: 'shimmer 2s linear infinite',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { transform: 'translateY(20px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        slideDown: { '0%': { transform: 'translateY(-10px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
      },
    },
  },
  plugins: [],
}
