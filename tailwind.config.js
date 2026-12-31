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
          DEFAULT: '#8D55DE',
          50: '#F6F2FE',
          100: '#EDE4FC',
          200: '#DCCBFA',
          300: '#C4A6F4',
          400: '#A97DEA',
          500: '#8D55DE',
          600: '#7C47CD',
          700: '#6F3DC0',
          800: '#5B31A0',
          900: '#40226F',
        },
        dark: {
          DEFAULT: '#FFFFFF',
          50: '#F5F5F7',
          100: '#EAF2FB',
          200: '#DCE9F6',
          300: '#FAFCFE',
          400: '#FFFFFF',
        },
        ink: {
          DEFAULT: '#1C1C1E',
          muted: '#5B6B80',
          faint: '#8A97A6',
        },
        gold: {
          DEFAULT: '#8D55DE',
          light: '#A97DEA',
          dark: '#6F3DC0',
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
