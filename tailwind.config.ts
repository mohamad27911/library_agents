import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Warm library palette
        cream: {
          50: '#FFFEF7',
          100: '#FEFCF0',
          200: '#FDF8E1',
          300: '#FCF3D1',
          400: '#F9EAB8',
          500: '#F5DFA0',
        },
        leather: {
          50: '#FAF5F0',
          100: '#F0E6DA',
          200: '#E1CCAF',
          300: '#CCA978',
          400: '#B8864D',
          500: '#8B5E34',
          600: '#6B4423',
          700: '#4A2E16',
          800: '#2D1B0D',
          900: '#1A0F07',
        },
        ink: {
          50: '#F5F4F3',
          100: '#E8E6E3',
          200: '#D1CCC6',
          300: '#A9A299',
          400: '#7A7167',
          500: '#524A42',
          600: '#3D372F',
          700: '#2B2621',
          800: '#1A1714',
          900: '#0D0B0A',
        },
        sage: {
          50: '#F4F7F4',
          100: '#E3EBE3',
          200: '#C7D7C7',
          300: '#9DB89D',
          400: '#739673',
          500: '#557555',
          600: '#435C43',
          700: '#364936',
          800: '#2B3A2B',
          900: '#1F291F',
        },
        burgundy: {
          50: '#FCF5F5',
          100: '#F8E8E8',
          200: '#F0CECE',
          300: '#E3A7A7',
          400: '#D17777',
          500: '#8B2323',
          600: '#6B1A1A',
          700: '#4A1212',
          800: '#2D0B0B',
          900: '#1A0606',
        },
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'Cambria', 'serif'],
        sans: ['Source Sans 3', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Consolas', 'monospace'],
      },
      backgroundImage: {
        'paper-texture': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E\")",
        'shelf-gradient': 'linear-gradient(180deg, transparent 0%, rgba(139, 94, 52, 0.1) 100%)',
      },
      boxShadow: {
        'book': '2px 2px 8px rgba(0, 0, 0, 0.15), inset -1px 0 0 rgba(255, 255, 255, 0.1)',
        'shelf': 'inset 0 -4px 8px rgba(0, 0, 0, 0.2), 0 4px 12px rgba(0, 0, 0, 0.15)',
        'card': '0 4px 20px rgba(0, 0, 0, 0.08)',
        'card-hover': '0 8px 30px rgba(0, 0, 0, 0.12)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
        'book-tilt': 'bookTilt 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(-20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        bookTilt: {
          '0%': { transform: 'rotateY(0deg)' },
          '50%': { transform: 'rotateY(-10deg)' },
          '100%': { transform: 'rotateY(0deg)' },
        },
      },
    },
  },
  plugins: [],
}
export default config
