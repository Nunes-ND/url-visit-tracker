import { PGlite } from '@electric-sql/pglite';
import {
	drizzle as drizzlePg,
	type NodePgDatabase,
} from 'drizzle-orm/node-postgres';
import {
	drizzle as drizzlePgLite,
	type PgliteDatabase,
} from 'drizzle-orm/pglite';
import { Pool } from 'pg';
import * as schema from './schema';

export type DBClient =
	| NodePgDatabase<typeof schema>
	| PgliteDatabase<typeof schema>;

export type DBConnections = Pool | PGlite;

export type Connections = {
	dbClient: DBClient;
	dbConnection: DBConnections;
};

function getDBConnection(): DBConnections {
	const dbConnection: DBConnections =
		process.env.NODE_ENV === 'development'
			? new PGlite(process.env.DATABASE_PATH)
			: new Pool({ connectionString: process.env.DATABASE_URL });
	return dbConnection;
}

async function getDBClient(dbConnection: DBConnections): Promise<DBClient> {
	if (dbConnection instanceof PGlite) {
		const dbClient = drizzlePgLite(dbConnection, { schema });
		return dbClient;
	}
	const dbClient = drizzlePg(dbConnection, { schema });
	return dbClient;
}

export async function getDbConnections(): Promise<Connections> {
	const dbConnection = getDBConnection();
	const dbClient = await getDBClient(dbConnection);
	return { dbClient, dbConnection };
}
