const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './index.html',
        './App.tsx',
        './components/**/*.{ts,tsx}',
    ],
    theme: {
        extend: {
            colors: {
                bg: token('bg'),
                bg2: token('bg2'),
                muted: token('muted'),
                text: token('text'),
                ink: token('ink'),
                ac: token('ac'),
                onac: token('onac'),
                sec: token('sec'),
                pill: 'rgb(255 248 240 / 0.075)',
                line: 'rgb(255 248 240 / 0.17)',
            },
            fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
        },
    },
    plugins: [],
};
