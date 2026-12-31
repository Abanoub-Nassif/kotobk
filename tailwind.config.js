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
      maxWidth: { container: '1200px' },
      boxShadow: {
        sm: '0 1px 2px rgba(16,24,40,0.06)',
        md: '0 4px 12px -2px rgba(16,24,40,0.08), 0 1px 2px rgba(16,24,40,0.04)',
        lg: '0 24px 48px -16px rgba(16,24,40,0.16)',
      },
      borderRadius: { sm: '8px', md: '12px', lg: '16px', xl: '24px' },
      colors: {
        accent: { DEFAULT: '#1F6FE0', soft: '#EFF6FF', strong: '#1D5FD0' },
        ink2: '#5B6B80',
        primary: {
          DEFAULT: '#1F6FE0',
          50: '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          300: '#93C5FD',
          400: '#4E93FF',
          500: '#2E7CF6',
          600: '#2E6FE0',
          700: '#1D5FD0',
          800: '#1E40AF',
          900: '#1E3A8A',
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
          faint: '#5B6B80',
        },
        gold: {
          DEFAULT: '#1F6FE0',
          light: '#4E93FF',
          dark: '#1D5FD0',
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
