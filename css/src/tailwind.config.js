/** Tailwind config. Run builds from /css/src so these paths resolve. */
module.exports = {
  content: ['../../*.html', '../../js/**/*.js'],
  theme: {
    extend: {
      colors: {
        // One calm accent colour: deep teal. brand-700 on white = 7.6:1 (WCAG AAA).
        brand: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          600: '#0f766e',
          700: '#115e59',
          800: '#134e4a',
          900: '#042f2e',
        },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'Cambria', '"Times New Roman"', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
      },
      maxWidth: { page: '72rem', prose: '40rem' },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'none' },
        },
      },
      animation: { 'fade-up': 'fade-up 0.7s ease-out both' },
    },
  },
  plugins: [],
};
