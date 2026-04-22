import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        // Tokens dinâmicos via CSS vars (setados no layout por ambiente)
        brand: {
          primary: 'var(--brand-primary)',
          secondary: 'var(--brand-secondary)',
          accent: 'var(--brand-accent)',
          muted: 'var(--brand-muted)',
        },
        // ITC
        itc: {
          primary: '#E30613',
          secondary: '#000000',
          accent: '#FFFFFF',
          muted: '#F5F5F5',
        },
        // MTC
        mtc: {
          primary: '#1E40AF',
          secondary: '#0F172A',
          accent: '#F1F5F9',
          muted: '#F8FAFC',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
