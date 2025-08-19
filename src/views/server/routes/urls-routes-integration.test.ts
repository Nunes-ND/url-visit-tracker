import type { PgliteDatabase } from 'drizzle-orm/pglite';
import type { FastifyInstance, InjectOptions } from 'fastify';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import * as schema from '@/models/database/schema';
import { createTestServer } from '@/tests/helpers/integration-helper';
import { errorSchema } from '@/views/server/schemas/error-schema';

describe('Urls route', () => {
	let server: FastifyInstance;
	let dbClient: PgliteDatabase<typeof schema>;
	const newUrlText = 'https://www.new_url.com';

	beforeAll(async () => {
		const testContext = await createTestServer();
		server = testContext.server;
		dbClient = testContext.dbClient;
	});

	afterAll(async () => {
		await server.close();
	});

	beforeEach(async () => {
		await dbClient.delete(schema.urlSchema);
	});

	describe('POST /urls/track', () => {
		it('should add a new url', async () => {
			const response = await server.inject({
				method: 'POST',
				url: '/urls/track',
				body: { url: newUrlText },
			});

			expect(response.statusCode).toBe(200);
			expect(response.json()).toEqual({
				message: 'Url added',
			});
		});

		it('should increment the visit number of a URL', async () => {
			const request: InjectOptions = {
				method: 'POST',
				url: '/urls/track',
				body: { url: newUrlText },
			};

			await server.inject(request);
			await server.inject(request);

			const response = await server.inject({
				method: 'GET',
				url: '/urls/count',
				query: { url: newUrlText },
			});

			expect(response.statusCode).toBe(200);
			expect(response.json()).toEqual({
				url: 'https://www.new_url.com',
				visits: 2,
			});
		});

		it.each([
			{
				description: 'is not provided',
				requestData: {
					method: 'POST',
					url: '/urls/track',
					body: {},
				},
			},
			{
				description: 'is invalid',
				requestData: {
					method: 'POST',
					url: '/urls/track',
					body: { url: 'invalid_url' },
				},
			},
		])(
			'should return an error if the url $description',
			async ({ requestData }) => {
				const response = await server.inject(requestData as InjectOptions);

				const responseData = response.json();
				const parsedResponseData = errorSchema.parse(responseData);
				expect(responseData).toEqual(parsedResponseData);
				expect(response.statusCode).toBe(400);
			},
		);
	});

	describe('GET /urls/count', () => {
		it('should count the visit number of a URL', async () => {
			await server.inject({
				method: 'POST',
				url: '/urls/track',
				body: { url: newUrlText },
			});

			const response = await server.inject({
				method: 'GET',
				url: '/urls/count',
				query: {
					url: 'https://www.new_url.com',
				},
			});

			expect(response.statusCode).toBe(200);
			expect(response.json()).toEqual({ url: newUrlText, visits: 1 });
		});

		it('should return an error if the url does not exist', async () => {
			const response = await server.inject({
				method: 'GET',
				url: '/urls/count',
				query: {
					url: 'https://www.inexistent_url.com',
				},
			});

			expect(response.statusCode).toBe(404);
			expect(response.json()).toEqual({ error: 'Url not found' });
		});

		it.each([
			{
				description: 'is not provided',
				requestData: {
					method: 'GET',
					url: '/urls/count?url=',
				},
			},
			{
				description: 'is invalid',
				requestData: {
					method: 'GET',
					url: '/urls/count?url=123',
				},
			},
		])(
			'should return an error if the url $description',
			async ({ requestData }) => {
				const response = await server.inject(requestData as InjectOptions);

				const responseData = response.json();
				const parsedResponseData = errorSchema.parse(responseData);
				expect(responseData).toEqual(parsedResponseData);
				expect(response.statusCode).toBe(400);
			},
		);
	});
});
