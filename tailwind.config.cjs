module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      },
      colors: {
        slategrid: {
          900: '#06080d',
          800: '#080b12',
          700: '#0c0f17'
        },
        metal: '#9aa3ad',
        electric: '#00a8ff',
        amber: '#ffb86b'
      }
    }
  },
  plugins: []
}
