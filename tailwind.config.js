/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#0B0F19',
        surface: '#111827',
        accent: '#3B82F6',
        easy: '#22C55E',
        medium: '#F59E0B',
        hard: '#EF4444',
        streak: {
          0: '#1F2937',
          1: '#14532D',
          2: '#15803D',
          3: '#22C55E',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderColor: {
        hairline: 'rgba(255, 255, 255, 0.08)',
      },
    },
  },
  plugins: [],
};
