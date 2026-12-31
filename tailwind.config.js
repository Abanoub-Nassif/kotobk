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
        // أزرق آبل — الفعل الأساسي فقط
        primary: {
          DEFAULT: '#007AFF',
          50: '#EAF3FF',
          100: '#D6E9FF',
          200: '#B3D6FF',
          300: '#7FBBFF',
          400: '#3D9BFF',
          500: '#007AFF',
          600: '#0066D6',
          700: '#0052AD',
          800: '#003E82',
          900: '#002A57',
        },
        // أسطح آبل (systemGray)
        dark: {
          DEFAULT: '#FFFFFF',
          50: '#F5F5F7',
          100: '#EDEDF0',
          200: '#E5E5EA',
          300: '#FAFAFC',
          400: '#FFFFFF',
        },
        ink: {
          DEFAULT: '#1D1D1F',
          muted: '#6E6E73',
          faint: '#8E8E93',
        },
        gold: {
          DEFAULT: '#007AFF',
          light: '#3D9BFF',
          dark: '#0066D6',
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
