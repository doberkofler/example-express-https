import {defineConfig} from 'vitest/config';

export default defineConfig({
	test: {
		environment: 'node',
		include: ['test/**/*.test.ts'],
		reporters: ['default'],
		coverage: {
			provider: 'v8',
			include: ['lib/**/*.ts'],
			reporter: ['text', 'html'],
			thresholds: {
				statements: 80,
				lines: 80,
				functions: 80,
				branches: 70,
			},
		},
	},
});
