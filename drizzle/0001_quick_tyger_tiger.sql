ALTER TABLE `users` RENAME COLUMN "user_id" TO "user_name";--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_normal_votes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_name` text,
	`vote_id` integer NOT NULL,
	`agree` integer DEFAULT false NOT NULL,
	`disagree` integer DEFAULT false NOT NULL,
	`abstain` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`user_name`) REFERENCES `users`(`user_name`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote_id`) REFERENCES `vote_data`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_normal_votes`("id", "user_name", "vote_id", "agree", "disagree", "abstain") SELECT "id", "user_name", "vote_id", "agree", "disagree", "abstain" FROM `normal_votes`;--> statement-breakpoint
DROP TABLE `normal_votes`;--> statement-breakpoint
ALTER TABLE `__new_normal_votes` RENAME TO `normal_votes`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `normal_votes_userName_voteId_unique` ON `normal_votes` (`user_name`,`vote_id`);--> statement-breakpoint
CREATE TABLE `__new_person_votes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_name` text,
	`vote_id` integer NOT NULL,
	`vote0` text,
	`vote1` text,
	`vote2` text,
	FOREIGN KEY (`user_name`) REFERENCES `users`(`user_name`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote_id`) REFERENCES `vote_data`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote0`) REFERENCES `vote_candidates`(`candidate`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote1`) REFERENCES `vote_candidates`(`candidate`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote2`) REFERENCES `vote_candidates`(`candidate`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_person_votes`("id", "user_name", "vote_id", "vote0", "vote1", "vote2") SELECT "id", "user_name", "vote_id", "vote0", "vote1", "vote2" FROM `person_votes`;--> statement-breakpoint
DROP TABLE `person_votes`;--> statement-breakpoint
ALTER TABLE `__new_person_votes` RENAME TO `person_votes`;--> statement-breakpoint
CREATE UNIQUE INDEX `person_votes_userName_voteId_unique` ON `person_votes` (`user_name`,`vote_id`);--> statement-breakpoint
CREATE TABLE `__new_user_votes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_name` text NOT NULL,
	`vote_id` integer NOT NULL,
	`is_connected` integer DEFAULT true NOT NULL,
	`is_entitled` integer DEFAULT false NOT NULL,
	`has_voted` integer DEFAULT false NOT NULL,
	`is_blocked` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`user_name`) REFERENCES `users`(`user_name`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote_id`) REFERENCES `vote_data`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_user_votes`("id", "user_name", "vote_id", "is_connected", "is_entitled", "has_voted", "is_blocked") SELECT "id", "user_name", "vote_id", "is_connected", "is_entitled", "has_voted", "is_blocked" FROM `user_votes`;--> statement-breakpoint
DROP TABLE `user_votes`;--> statement-breakpoint
ALTER TABLE `__new_user_votes` RENAME TO `user_votes`;--> statement-breakpoint
CREATE UNIQUE INDEX `user_votes_userName_voteId_unique` ON `user_votes` (`user_name`,`vote_id`);--> statement-breakpoint
CREATE TABLE `__new_vote_data` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`board` text NOT NULL,
	`is_person_vote` integer NOT NULL,
	`is_secret` integer NOT NULL,
	`has_started` integer DEFAULT false NOT NULL,
	`is_closed` integer DEFAULT false NOT NULL,
	`created_by` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`created_by`) REFERENCES `users`(`user_name`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_vote_data`("id", "title", "board", "is_person_vote", "is_secret", "has_started", "is_closed", "created_by", "created_at") SELECT "id", "title", "board", "is_person_vote", "is_secret", "has_started", "is_closed", "created_by", "created_at" FROM `vote_data`;--> statement-breakpoint
DROP TABLE `vote_data`;--> statement-breakpoint
ALTER TABLE `__new_vote_data` RENAME TO `vote_data`;