import { eq } from 'drizzle-orm';
import type { DBClient } from '../database';
import { urlSchema } from '../database/schema';

export class UrlRepository {
	constructor(private dbClient: DBClient) {}

	async create(url: string) {
		await this.dbClient.insert(urlSchema).values({ url }).execute();
	}

	async findByUrl(url: string) {
		const result = await this.dbClient
			.select()
			.from(urlSchema)
			.where(eq(urlSchema.url, url))
			.limit(1);
		return result.length === 0 ? undefined : result[0];
	}

	async update(url: string, visits: number): Promise<void> {
		await this.dbClient
			.update(urlSchema)
			.set({ visits })
			.where(eq(urlSchema.url, url))
			.execute();
	}
}
