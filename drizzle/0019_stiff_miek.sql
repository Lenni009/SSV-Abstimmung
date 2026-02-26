PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_ignored_votes` (
	`user_id` text,
	`vote_id` integer NOT NULL,
	PRIMARY KEY(`user_id`, `vote_id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote_id`) REFERENCES `vote_data`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_ignored_votes`("user_id", "vote_id") SELECT "user_id", "vote_id" FROM `ignored_votes`;--> statement-breakpoint
DROP TABLE `ignored_votes`;--> statement-breakpoint
ALTER TABLE `__new_ignored_votes` RENAME TO `ignored_votes`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE TABLE `__new_user_votes` (
	`user_id` text NOT NULL,
	`vote_id` integer NOT NULL,
	`is_entitled` integer DEFAULT false NOT NULL,
	`has_voted` integer DEFAULT false NOT NULL,
	PRIMARY KEY(`user_id`, `vote_id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote_id`) REFERENCES `vote_data`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_user_votes`("user_id", "vote_id", "is_entitled", "has_voted") SELECT "user_id", "vote_id", "is_entitled", "has_voted" FROM `user_votes`;--> statement-breakpoint
DROP TABLE `user_votes`;--> statement-breakpoint
ALTER TABLE `__new_user_votes` RENAME TO `user_votes`;