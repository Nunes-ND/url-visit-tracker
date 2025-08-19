import type { UrlRepository } from '../../models/repositories/url-repository';

export class UrlService {
	constructor(private urlRepository: UrlRepository) {}

	async trackUrl(url: string): Promise<void> {
		const urlExists = await this.urlRepository.findByUrl(url);
		if (!urlExists) {
			await this.urlRepository.create(url);
			return;
		}
		await this.urlRepository.update(url, urlExists.visits + 1);
	}

	async countUrl(url: string): Promise<number> {
		const urlExists = await this.urlRepository.findByUrl(url);
		if (!urlExists) {
			return 0;
		}
		return urlExists.visits;
	}
}
