import Fastify from 'fastify';
import {
	serializerCompiler,
	validatorCompiler,
	type ZodTypeProvider,
} from 'fastify-type-provider-zod';
import type { getServices } from '@/index';
import { loggerConfig } from './configs/logger-config';
import { errorHandlerPlugin } from './plugins/erro-handler-plugin';
import { urlsRoutes } from './routes/urls-routes';

export function createServer(serverConfig: ReturnType<typeof getServices>) {
	const server = Fastify({
		logger: loggerConfig,
	}).withTypeProvider<ZodTypeProvider>();

	server.setValidatorCompiler(validatorCompiler);
	server.setSerializerCompiler(serializerCompiler);
	server.register(errorHandlerPlugin);

	server.register(urlsRoutes, { urlService: serverConfig.urlService });

	return server;
}
