import type { Config } from "tailwindcss";

const config: Config = {
    darkMode: ["class"],
    content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
  	extend: {
  		colors: {
			// Text and buttons use DEFAULT (at least 4.5:1); `soft` is for tinted surfaces.
			primary: { DEFAULT: '#3a6496', soft: '#e6eef6' },
			secondary: { DEFAULT: '#d2a1d6', soft: '#f7ebf6' },
			accent: '#a34d7b',
			background: '#f6f9fb',
			paragraph: '#0a1016',
			muted: '#51606f',
			// `strong` outlines form fields (at least 3:1); DEFAULT is for cards and dividers.
			line: { DEFAULT: '#d8e1ea', strong: '#74879a' },
			danger: '#b42318',
  		},
  		fontFamily: {
  			sans: ['var(--font-geist-sans)', 'system-ui', 'sans-serif'],
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		}
  	}
  },
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  plugins: [require("tailwindcss-animate")],
};
export default config;
