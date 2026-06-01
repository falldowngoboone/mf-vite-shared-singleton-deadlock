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
	base: 'http://localhost:5100/',
	plugins: [
		federation({
			name: 'host',
			dts: false,
			remotes: {
				remote: {
					type: 'module',
					name: 'remote',
					entry: 'http://localhost:5101/remoteEntry.js',
					entryGlobalName: 'remote',
					shareScope: 'default',
				},
			},
			shared,
		}),
		react(),
	],
	build: {target: 'chrome89'},
	server: {port: 5100, strictPort: true},
	preview: {port: 5100, strictPort: true},
});
