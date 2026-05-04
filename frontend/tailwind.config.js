export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        background: '#0f1117',
        surface: '#1a1d27',
        panel: '#121520',
        border: 'rgba(255, 255, 255, 0.08)',
        accent: '#7c3aed',
        accentSoft: '#a78bfa',
        low: '#14b8a6',
        medium: '#f59e0b',
        high: '#f97316',
      },
      fontFamily: {
        heading: ['Sora', 'sans-serif'],
        sans: ['DM Sans', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(124, 58, 237, 0.55), 0 18px 45px rgba(124, 58, 237, 0.24)',
        card: '0 10px 30px rgba(4, 8, 20, 0.28)',
      },
      backgroundImage: {
        noise: "radial-gradient(circle at 20% 20%, rgba(124,58,237,0.16), transparent 30%), radial-gradient(circle at 80% 0%, rgba(34,211,238,0.08), transparent 22%), radial-gradient(circle at 50% 100%, rgba(249,115,22,0.06), transparent 20%)",
      },
      transitionTimingFunction: {
        swift: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
