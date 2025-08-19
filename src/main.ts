import { getServices } from '.';
import { getDbConnections } from './models/database';
import { createServer } from './views/server';

async function bootstrap() {
	const connections = await getDbConnections();
	if (!connections) {
		console.error('Failed to establish database connection.');
		process.exit(1);
	}

	const services = getServices(connections.dbClient);

	const server = createServer({ urlService: services.urlService });

	server.listen({ port: Number(process.env.PORT), host: '0.0.0.0' });
}

bootstrap();
