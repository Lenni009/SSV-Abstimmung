ALTER TABLE `users` RENAME COLUMN "user_id" TO "email_hash";--> statement-breakpoint
DROP INDEX `users_userId_unique`;--> statement-breakpoint
CREATE UNIQUE INDEX `users_emailHash_unique` ON `users` (`email_hash`);