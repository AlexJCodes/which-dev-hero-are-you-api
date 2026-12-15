/// <reference types="node" />

import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseEnv } from 'node:util'
import { defineConfig, devices } from '@playwright/test'

const testEnvPath = join(__dirname, '.env.test')
const testEnv = existsSync(testEnvPath) ? parseEnv(readFileSync(testEnvPath, 'utf8')) : {}

export default defineConfig({
	testDir: './__tests__/e2e',
	testMatch: '**/*.spec.ts',
	workers: 1,
	retries: 0,
	forbidOnly: !!process.env.CI,
	reporter: [['list'], ['html', { open: 'never' }]],

	webServer: [
		{
			name: 'Backend',
			command: 'npm run build && node --env-file=.env.test dist/server.js',
			url: 'http://localhost:3001/health',
			reuseExistingServer: false,
			timeout: 60_000,
			env: {
				PORT: '3001',
				DB_HOST: '127.0.0.1',
				DB_PORT: '3307',
				DB_NAME: 'dev_hero_test',
				DB_USER: 'dev_hero_test',
				// Use the test file's password even when the shell exports DB_PASSWORD.
				DB_PASSWORD: testEnv.DB_PASSWORD ?? '',
				DB_SSL_MODE: 'disabled',
				DOTENV_CONFIG_PATH: testEnvPath,
				DOTENV_CONFIG_OVERRIDE: '',
			},
		},
		{
			name: 'Frontend',
			command: 'npm --prefix client run dev -- --port 5174 --strictPort',
			url: 'http://localhost:5174',
			reuseExistingServer: false,
			timeout: 60_000,
			env: {
				VITE_API_BASE_URL: 'http://localhost:3001',
			},
		},
	],

	use: {
		baseURL: 'http://localhost:5174',
		trace: 'retain-on-failure',
		screenshot: 'only-on-failure',
	},

	projects: [
		{
			name: 'chromium',
			use: { ...devices['Desktop Chrome'] },
		},
	],
})
