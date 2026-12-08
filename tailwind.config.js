/** Design tokens live as CSS variables in src/styles/tokens.css; Tailwind maps onto them. */
const rgb = (name) => `rgb(var(--rgb-${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    screens: { sm: '640px', md: '768px', lg: '1024px', xl: '1280px', '2xl': '1536px' },
    extend: {
      colors: {
        canvas: rgb('canvas'),
        sand: rgb('sand'),
        ink: rgb('ink'),
        muted: rgb('muted'),
        accent: { DEFAULT: rgb('accent'), ink: rgb('accent-ink'), soft: rgb('accent-soft') },
        umber: rgb('umber'),
        gold: { DEFAULT: rgb('gold'), ink: rgb('gold-ink') },
        line: 'var(--c-line)',
      },
      fontFamily: {
        // Rounded type system (client request): Quicksand headings, Nunito for everything else.
        display: ['Quicksand', 'Nunito', 'system-ui', 'sans-serif'],
        sans: ['Nunito', 'system-ui', 'sans-serif'],
        // "mono" is the small uppercase label style; kept rounded to match.
        mono: ['Nunito', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display-xl': ['clamp(2.6rem, 1.7rem + 4.2vw, 5.5rem)', { lineHeight: '1.02', letterSpacing: '-0.025em' }],
        'display-lg': ['clamp(2.2rem, 1.6rem + 2.7vw, 4rem)', { lineHeight: '1.08', letterSpacing: '-0.02em' }],
        'display-md': ['clamp(1.8rem, 1.4rem + 1.7vw, 2.8rem)', { lineHeight: '1.12', letterSpacing: '-0.015em' }],
        'display-sm': ['clamp(1.35rem, 1.15rem + 0.8vw, 1.75rem)', { lineHeight: '1.2', letterSpacing: '-0.01em' }],
        label: ['0.6875rem', { lineHeight: '1rem', letterSpacing: '0.12em' }],
      },
      maxWidth: { prose: '62ch', shell: '88rem' },
      transitionTimingFunction: { studio: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      boxShadow: { soft: '0 24px 60px -32px rgba(20, 27, 51, 0.35)', lift: '0 12px 32px -18px rgba(20, 27, 51, 0.45)' },
    },
  },
  plugins: [],
};
