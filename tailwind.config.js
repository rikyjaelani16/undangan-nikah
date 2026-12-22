/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F7F3EC',
        sand: '#EDE5D8',
        line: '#D9CFBE',
        ink: '#2B2A25',
        muted: '#6B665A',
        olive: '#3E4A38',
        bronze: '#855838',
        clay: '#B25F3A',
        moss: '#2F3A2B',
        // Desain 2 (doodle)
        krem: '#F1ECD9',
        marun: '#8B3A44',
        zaitun: '#5E6624',
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Jost Variable"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
