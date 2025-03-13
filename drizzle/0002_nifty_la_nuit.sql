ALTER TABLE `users` RENAME COLUMN "token" TO "user_id";--> statement-breakpoint
DROP INDEX `users_token_unique`;--> statement-breakpoint
CREATE UNIQUE INDEX `users_userId_unique` ON `users` (`user_id`);