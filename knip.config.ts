import {type KnipConfig} from 'knip';

const config: KnipConfig = {
	treatConfigHintsAsErrors: true,
	entry: ['test/**/*.test.ts'],
	project: ['lib/**/*.ts', 'test/**/*.ts'],
};

export default config;
