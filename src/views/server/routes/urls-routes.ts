import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import type { UrlService } from '../../../controllers/services/url-service';
import { errorSchema } from '../schemas/error-schema';

export const urlsRoutes: FastifyPluginAsyncZod<{
	urlService: UrlService;
}> = async (server, options) => {
	const { urlService } = options;

	server.post(
		'/urls/track',
		{
			schema: {
				body: z.object({
					url: z.url(),
				}),
				response: {
					200: z.object({
						message: z.string(),
					}),
					400: errorSchema,
				},
			},
		},
		async (request, reply) => {
			await urlService.trackUrl(request.body.url);
			return reply.status(200).send({ message: 'Url added' });
		},
	);

	server.get(
		'/urls/count',
		{
			schema: {
				querystring: z.object({
					url: z.url(),
				}),
				response: {
					200: z.object({
						url: z.string(),
						visits: z.number(),
					}),
					400: errorSchema,
					404: z.object({
						error: z.string(),
					}),
				},
			},
		},
		async (request, reply) => {
			const visitsCount = await urlService.countUrl(request.query.url);
			if (!visitsCount) {
				return reply.status(404).send({ error: 'Url not found' });
			}
			reply.status(200).send({ url: request.query.url, visits: visitsCount });
		},
	);
};
