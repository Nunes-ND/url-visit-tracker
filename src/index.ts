import { UrlService } from './controllers/services/url-service';
import type { DBClient } from './models/database';
import { UrlRepository } from './models/repositories/url-repository';

export function getServices(dbClient: DBClient) {
	const urlRepository = new UrlRepository(dbClient);
	const urlService = new UrlService(urlRepository);

	return { urlService };
}
