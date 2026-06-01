import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {federation} from '@module-federation/vite';

const shared = {
	'@repro/api': {singleton: true},
	'@repro/i18n': {singleton: true},
	react: {singleton: true},
	'react-dom': {singleton: true},
};

export default defineConfig({
	base: 'http://localhost:5101/',
	plugins: [
		federation({
			name: 'remote',
			filename: 'remoteEntry.js',
			dts: false,
			exposes: {
				'./Widget': './src/Widget.tsx',
			},
			shared,
		}),
		react(),
	],
	build: {target: 'chrome89'},
	server: {port: 5101, strictPort: true},
	preview: {port: 5101, strictPort: true},
});
