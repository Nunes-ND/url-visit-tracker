import { migrate } from 'drizzle-orm/pglite/migrator';
import { beforeAll, beforeEach } from 'vitest';
import * as schema from '../../src/models/database/schema';
import { dbClient } from '../helpers/integration-helper';

beforeAll(async () => {
	await migrate(dbClient, { migrationsFolder: 'drizzle' });
});

beforeEach(async () => {
	await dbClient.delete(schema.urlSchema);
});
