PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_person_votes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` text,
	`vote_id` integer NOT NULL,
	`vote0` integer,
	`vote1` integer,
	`vote2` integer,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`user_id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote_id`) REFERENCES `vote_data`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote0`) REFERENCES `vote_candidates`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote1`) REFERENCES `vote_candidates`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote2`) REFERENCES `vote_candidates`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_person_votes`("id", "user_id", "vote_id", "vote0", "vote1", "vote2") SELECT "id", "user_id", "vote_id", "vote0", "vote1", "vote2" FROM `person_votes`;--> statement-breakpoint
DROP TABLE `person_votes`;--> statement-breakpoint
ALTER TABLE `__new_person_votes` RENAME TO `person_votes`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `person_votes_userId_voteId_unique` ON `person_votes` (`user_id`,`vote_id`);