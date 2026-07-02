/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        neon: {
          cyan: '#00e5ff',
          blue: '#2f6bff',
          violet: '#b16bff',
          pink: '#ff2d95',
          amber: '#ffb43d',
          red: '#ff3b52',
          green: '#4dffa6',
        },
        panel: {
          DEFAULT: 'rgba(10, 14, 26, 0.72)',
          solid: '#0a0e1a',
        },
      },
      fontFamily: {
        display: ['"Rajdhani"', '"Segoe UI"', 'system-ui', 'sans-serif'],
        mono: ['"Share Tech Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        neon: '0 0 20px rgba(0, 229, 255, 0.35)',
        'neon-pink': '0 0 20px rgba(255, 45, 149, 0.35)',
      },
      keyframes: {
        'pulse-fast': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.35' },
        },
        'scan-sweep': {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        'flicker': {
          '0%, 100%': { opacity: '1' },
          '92%': { opacity: '1' },
          '93%': { opacity: '0.4' },
          '94%': { opacity: '1' },
          '96%': { opacity: '0.6' },
          '97%': { opacity: '1' },
        },
      },
      animation: {
        'pulse-fast': 'pulse-fast 1s ease-in-out infinite',
        'scan-sweep': 'scan-sweep 2.2s linear infinite',
        'flicker': 'flicker 4s linear infinite',
      },
    },
  },
  plugins: [],
}
