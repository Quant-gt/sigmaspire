/**
 * SigmaSpire Tailwind CSS Theme Preset
 * Integrate into tailwind.config.js:
 * presets: [require('./SigmaSpire_Brandkit/tokens/tailwind-brand-theme.js')]
 */

module.exports = {
  theme: {
    extend: {
      colors: {
        ss: {
          canvas: '#11100E',
          panel: '#181614',
          elevated: '#271F24',
          copper: {
            DEFAULT: '#E07A5F',
            dark: '#C85A32',
            light: '#F29E4C',
          },
          plasma: {
            DEFAULT: '#5E72E4',
            light: '#7C8FF8',
            dark: '#4054B2',
          },
          ivory: {
            DEFAULT: '#F4F1EA',
            metallic: '#C2BCB0',
            muted: '#A6A096',
          },
          profit: '#10B981',
          loss: '#EF4444',
          warning: '#F59E0B',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
        sans: ['"Inter"', 'sans-serif'],
      },
      boxShadow: {
        'glow-copper': '0 0 24px rgba(224, 122, 95, 0.35)',
        'glow-plasma': '0 0 24px rgba(94, 114, 228, 0.40)',
      },
    },
  },
};
