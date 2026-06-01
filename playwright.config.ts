import {defineConfig, devices} from '@playwright/test';

export default defineConfig({
	testDir: './tests',
	timeout: 30_000,
	retries: 0,
	reporter: [['list']],
	use: {
		baseURL: 'http://localhost:5100',
		trace: 'retain-on-failure',
	},
	projects: [
		{name: 'chromium', use: {...devices['Desktop Chrome']}},
		{name: 'webkit', use: {...devices['Desktop Safari']}},
	],
	webServer: [
		{
			command: 'npm run preview -w @repro/remote',
			url: 'http://localhost:5101/remoteEntry.js',
			reuseExistingServer: false,
			timeout: 30_000,
		},
		{
			command: 'npm run preview -w @repro/host',
			url: 'http://localhost:5100/',
			reuseExistingServer: false,
			timeout: 30_000,
		},
	],
});
