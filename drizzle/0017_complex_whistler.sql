PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_ignored_votes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` text,
	`vote_id` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote_id`) REFERENCES `vote_data`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_ignored_votes`("id", "user_id", "vote_id") SELECT "id", "user_id", "vote_id" FROM `ignored_votes`;--> statement-breakpoint
DROP TABLE `ignored_votes`;--> statement-breakpoint
ALTER TABLE `__new_ignored_votes` RENAME TO `ignored_votes`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `ignored_votes_userId_voteId_unique` ON `ignored_votes` (`user_id`,`vote_id`);--> statement-breakpoint
CREATE TABLE `__new_normal_votes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` text,
	`vote_id` integer NOT NULL,
	`agree` integer DEFAULT false NOT NULL,
	`disagree` integer DEFAULT false NOT NULL,
	`abstain` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote_id`) REFERENCES `vote_data`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_normal_votes`("id", "user_id", "vote_id", "agree", "disagree", "abstain") SELECT "id", "user_id", "vote_id", "agree", "disagree", "abstain" FROM `normal_votes`;--> statement-breakpoint
DROP TABLE `normal_votes`;--> statement-breakpoint
ALTER TABLE `__new_normal_votes` RENAME TO `normal_votes`;--> statement-breakpoint
CREATE UNIQUE INDEX `normal_votes_userId_voteId_unique` ON `normal_votes` (`user_id`,`vote_id`);--> statement-breakpoint
CREATE TABLE `__new_person_votes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` text,
	`vote_id` integer NOT NULL,
	`vote0` integer,
	`vote1` integer,
	`vote2` integer,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote_id`) REFERENCES `vote_data`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote0`) REFERENCES `vote_candidates`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote1`) REFERENCES `vote_candidates`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote2`) REFERENCES `vote_candidates`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_person_votes`("id", "user_id", "vote_id", "vote0", "vote1", "vote2") SELECT "id", "user_id", "vote_id", "vote0", "vote1", "vote2" FROM `person_votes`;--> statement-breakpoint
DROP TABLE `person_votes`;--> statement-breakpoint
ALTER TABLE `__new_person_votes` RENAME TO `person_votes`;--> statement-breakpoint
CREATE UNIQUE INDEX `person_votes_userId_voteId_unique` ON `person_votes` (`user_id`,`vote_id`);--> statement-breakpoint
CREATE TABLE `__new_user_votes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` text NOT NULL,
	`vote_id` integer NOT NULL,
	`is_entitled` integer DEFAULT false NOT NULL,
	`has_voted` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote_id`) REFERENCES `vote_data`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_user_votes`("id", "user_id", "vote_id", "is_entitled", "has_voted") SELECT "id", "user_id", "vote_id", "is_entitled", "has_voted" FROM `user_votes`;--> statement-breakpoint
DROP TABLE `user_votes`;--> statement-breakpoint
ALTER TABLE `__new_user_votes` RENAME TO `user_votes`;--> statement-breakpoint
CREATE UNIQUE INDEX `user_votes_userId_voteId_unique` ON `user_votes` (`user_id`,`vote_id`);--> statement-breakpoint
CREATE TABLE `__new_vote_data` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`board` text NOT NULL,
	`is_person_vote` integer NOT NULL,
	`is_secret` integer NOT NULL,
	`is_join_enabled` integer DEFAULT true NOT NULL,
	`has_started` integer DEFAULT false NOT NULL,
	`is_closed` integer DEFAULT false NOT NULL,
	`is_published` integer DEFAULT false NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`created_by` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_vote_data`("id", "title", "description", "board", "is_person_vote", "is_secret", "is_join_enabled", "has_started", "is_closed", "is_published", "is_deleted", "created_by", "created_at") SELECT "id", "title", "description", "board", "is_person_vote", "is_secret", "is_join_enabled", "has_started", "is_closed", "is_published", "is_deleted", "created_by", "created_at" FROM `vote_data`;--> statement-breakpoint
DROP TABLE `vote_data`;--> statement-breakpoint
ALTER TABLE `__new_vote_data` RENAME TO `vote_data`;