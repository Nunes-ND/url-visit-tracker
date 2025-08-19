import z from 'zod';

export const errorSchema = z.object({
	error: z.string(),
	message: z.string(),
	details: z.object({
		issues: z.array(
			z.object({
				instancePath: z.string(),
				keyword: z.string(),
				message: z.string(),
				params: z.object({
					expected: z.string().optional(),
					format: z.string().optional(),
				}),
				schemaPath: z.string(),
			}),
		),
		method: z.string(),
		url: z.string(),
	}),
});
