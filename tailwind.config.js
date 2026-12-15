/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        deep: v('deep'),
        bg: v('bg'),
        card: v('card'),
        raised: v('raised'),
        t1: v('t1'),
        t2: v('t2'),
        t3: v('t3'),
        accent: v('accent'),
        'on-accent': v('on-accent'),
        pos: v('pos'),
        neg: v('neg'),
      },
      fontFamily: {
        sans: ['"Instrument Sans"', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'sans-serif'],
        logic: ['"STIX Two Text"', '"Logic Symbols"', 'Cambria', 'Georgia', 'serif'],
      },
      borderColor: { line: 'rgb(var(--t1) / 0.08)' },
      transitionTimingFunction: { out: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    },
  },
  plugins: [],
};
