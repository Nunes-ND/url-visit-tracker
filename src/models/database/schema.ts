import {
	integer,
	pgTable,
	timestamp,
	uuid,
	varchar,
} from 'drizzle-orm/pg-core';

export const urlSchema = pgTable('urls', {
	id: uuid('id').notNull().primaryKey().defaultRandom(),
	url: varchar('url', { length: 255 }).notNull(),
	visits: integer('visits').notNull().default(1),
	createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
	updatedAt: timestamp('updated_at', { withTimezone: true })
		.defaultNow()
		.$onUpdate(() => new Date()),
});
