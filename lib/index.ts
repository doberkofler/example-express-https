import {configLoad, parseArguments} from './config.js';
import {createHttpsServer} from './server.js';

const configFilename = parseArguments();
const config = configLoad(configFilename);
const port = config.port ?? 443;
const server = createHttpsServer(config);

server.listen(port, (): void => {
	process.stdout.write(`Listening on https://localhost:${port}/\n`);
});
