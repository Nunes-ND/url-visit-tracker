import type { FastifyPluginAsync } from 'fastify';
import { fastifyPlugin } from 'fastify-plugin';
import {
	hasZodFastifySchemaValidationErrors,
	isResponseSerializationError,
} from 'fastify-type-provider-zod';

export const errorHandlerPlugin: FastifyPluginAsync = fastifyPlugin(
	async (server) => {
		server.setErrorHandler((error, req, reply) => {
			if (hasZodFastifySchemaValidationErrors(error)) {
				error.validation;
				return reply.code(400).send({
					error: 'Response Validation Error',
					message: "Request doesn't match the validation schema",
					details: {
						issues: error.validation,
						method: req.method,
						url: req.url,
					},
				});
			}

			if (isResponseSerializationError(error)) {
				return reply.code(500).send({
					error: 'Internal Server Error',
					message: "Response doesn't match the serialization schema",
					statusCode: 500,
					details: {
						issues: error.cause.issues,
						method: error.method,
						url: error.url,
					},
				});
			}
		});
	},
);
