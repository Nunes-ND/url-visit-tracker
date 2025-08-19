import { PGlite } from '@electric-sql/pglite';
import { drizzle, type PgliteDatabase } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { UrlService } from '../../src/controllers/services/url-service';
import * as schema from '../../src/models/database/schema';
import { UrlRepository } from '../../src/models/repositories/url-repository';
import { createServer } from '../../src/views/server';

export async function createTestServer() {
	const pglite = new PGlite();
	const dbClient: PgliteDatabase<typeof schema> = drizzle(pglite, { schema });

	await migrate(dbClient, { migrationsFolder: 'drizzle' });

	const urlRepository = new UrlRepository(dbClient);
	const urlService = new UrlService(urlRepository);
	const testServer = createServer({ urlService });

	return { server: testServer, dbClient };
}
