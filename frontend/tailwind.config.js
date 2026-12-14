/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        platinum: '#F5F5F5',
        charcoal: '#202020',
        lime: {
          electric: '#D4F542',
          hover: '#B9D92F',
          light: '#F0F9CE',
        },
        deepblack: '#121212',
        darkcard: '#303030',
        bodytext: '#404040',
        mutedtext: '#737373',
        borderline: '#E0E0E0',
        success: '#15803D',
        warning: '#B45309',
        danger: '#DC2626',
      },
      fontFamily: {
        heading: ['"Space Grotesk"', '"Noto Sans Tamil"', 'sans-serif'],
        body: ['Manrope', '"Noto Sans Tamil"', 'sans-serif'],
      },
      borderRadius: {
        card: '20px',
      },
      maxWidth: {
        container: '1440px',
      },
    },
  },
  plugins: [],
};
