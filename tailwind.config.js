/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: { extend: {
    colors: {
      'obsidian-black': '#050505', 'deep-charcoal': '#101010', graphite: '#1B1B1B',
      'metallic-silver': '#BFC0C0', 'chrome-white': '#E8E8E8', 'muted-gray': '#777777',
      'outline-variant': '#2E3131', surface: '#050505', 'on-surface': '#E8E8E8',
    },
    fontFamily: { display: ['Gelasio', 'serif'], body: ['PT Sans', 'sans-serif'], label: ['PT Mono', 'monospace'] },
    spacing: { 'gutter-xs': '4px', 'gutter-sm': '8px', 'gutter-md': '16px', 'gutter-lg': '24px', 'gutter-xl': '32px', 'section-gap': '96px', 'section-gap-lg': '144px', 'page-margin': '32px' },
    borderRadius: { none: '0px', sm: '2px' },
  } },
  plugins: [],
};
