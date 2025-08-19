import { beforeEach, describe, expect, it, type Mocked, vi } from 'vitest';
import type { DBClient } from '@/models/database';
import type * as schema from '@/models/database/schema';
import { UrlRepository } from '@/models/repositories/url-repository';
import { UrlService } from './url-service';

vi.mock('@/models/repositories/url-repository');

describe('Url service', () => {
	const newUrlText = 'https://www.new_url.com';
	const dummyDbClient = {} as DBClient;
	let urlRepository: Mocked<UrlRepository>;
	let urlServiceSut: UrlService;

	const mockUrlRecord: typeof schema.urlSchema.$inferSelect = {
		id: 'mock-id',
		url: newUrlText,
		visits: 1,
		createdAt: new Date(),
		updatedAt: new Date(),
	};

	beforeEach(() => {
		urlRepository = new UrlRepository(dummyDbClient) as Mocked<UrlRepository>;
		urlServiceSut = new UrlService(urlRepository);
		vi.resetAllMocks();
	});

	describe('trackUrl', () => {
		it('should track a new url', async () => {
			await urlServiceSut.trackUrl(newUrlText);

			expect(urlRepository.findByUrl).toHaveBeenCalledWith(newUrlText);
			expect(urlRepository.create).toHaveBeenCalledWith(newUrlText);
			expect(urlRepository.update).not.toHaveBeenCalled();
		});

		it('should track an url that already exists', async () => {
			urlRepository.findByUrl.mockResolvedValue(mockUrlRecord);

			await urlServiceSut.trackUrl(newUrlText);

			expect(urlRepository.findByUrl).toHaveBeenCalledWith(newUrlText);
			expect(urlRepository.create).not.toHaveBeenCalled();
			expect(urlRepository.update).toHaveBeenCalledWith(newUrlText, 2);
		});

		it('should increment the visit number of an url', async () => {
			const visits = 5;
			urlRepository.findByUrl
				.mockResolvedValueOnce(undefined)
				.mockResolvedValue({ ...mockUrlRecord, visits });
			const url = 'https://www.increment_url.com';

			for (let i = 0; i < visits; i++) {
				await urlServiceSut.trackUrl(url);
			}

			expect(urlRepository.findByUrl).toHaveBeenCalledTimes(visits);
			expect(urlRepository.create).toHaveBeenCalledTimes(1);
			expect(urlRepository.update).toHaveBeenCalledTimes(visits - 1);
		});
	});

	describe('countUrl', () => {
		it('should return 1 when url has been tracked', async () => {
			urlRepository.findByUrl.mockResolvedValue(mockUrlRecord);
			const url = 'https://www.tracked_url.com';

			const result = await urlServiceSut.countUrl(url);
			expect(result).toBe(1);
		});

		it('should return 0 when url has not been tracked', async () => {
			urlRepository.findByUrl.mockResolvedValue(undefined);
			const url = 'https://www.not_tracked_url.com';

			const result = await urlServiceSut.countUrl(url);
			expect(result).toBe(0);
		});
	});
});
