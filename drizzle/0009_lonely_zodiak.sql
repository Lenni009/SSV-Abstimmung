ALTER TABLE `users` ADD `custom_name` text;--> statement-breakpoint
ALTER TABLE `users` ADD `changed_at` integer DEFAULT 0 NOT NULL;