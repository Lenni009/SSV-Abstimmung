ALTER TABLE `ignored_votes` RENAME TO `vote_ignores`;--> statement-breakpoint
ALTER TABLE `normal_votes` RENAME TO `vote_normal_ballots`;--> statement-breakpoint
ALTER TABLE `user_votes` RENAME TO `vote_participants`;--> statement-breakpoint
ALTER TABLE `person_votes` RENAME TO `vote_person_ballots`;--> statement-breakpoint
ALTER TABLE `vote_data` RENAME TO `votes`;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_vote_ignores` (
	`user_id` text,
	`vote_id` integer NOT NULL,
	PRIMARY KEY(`user_id`, `vote_id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote_id`) REFERENCES `votes`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_vote_ignores`("user_id", "vote_id") SELECT "user_id", "vote_id" FROM `vote_ignores`;--> statement-breakpoint
DROP TABLE `vote_ignores`;--> statement-breakpoint
ALTER TABLE `__new_vote_ignores` RENAME TO `vote_ignores`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE TABLE `__new_vote_normal_ballots` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` text,
	`vote_id` integer NOT NULL,
	`agree` integer DEFAULT false NOT NULL,
	`disagree` integer DEFAULT false NOT NULL,
	`abstain` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote_id`) REFERENCES `votes`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_vote_normal_ballots`("id", "user_id", "vote_id", "agree", "disagree", "abstain") SELECT "id", "user_id", "vote_id", "agree", "disagree", "abstain" FROM `vote_normal_ballots`;--> statement-breakpoint
DROP TABLE `vote_normal_ballots`;--> statement-breakpoint
ALTER TABLE `__new_vote_normal_ballots` RENAME TO `vote_normal_ballots`;--> statement-breakpoint
CREATE UNIQUE INDEX `vote_normal_ballots_userId_voteId_unique` ON `vote_normal_ballots` (`user_id`,`vote_id`);--> statement-breakpoint
CREATE TABLE `__new_vote_participants` (
	`user_id` text NOT NULL,
	`vote_id` integer NOT NULL,
	`is_entitled` integer DEFAULT false NOT NULL,
	`has_voted` integer DEFAULT false NOT NULL,
	PRIMARY KEY(`user_id`, `vote_id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote_id`) REFERENCES `votes`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_vote_participants`("user_id", "vote_id", "is_entitled", "has_voted") SELECT "user_id", "vote_id", "is_entitled", "has_voted" FROM `vote_participants`;--> statement-breakpoint
DROP TABLE `vote_participants`;--> statement-breakpoint
ALTER TABLE `__new_vote_participants` RENAME TO `vote_participants`;--> statement-breakpoint
CREATE TABLE `__new_vote_person_ballots` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` text,
	`vote_id` integer NOT NULL,
	`vote0` integer,
	`vote1` integer,
	`vote2` integer,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote_id`) REFERENCES `votes`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote0`) REFERENCES `vote_candidates`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote1`) REFERENCES `vote_candidates`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote2`) REFERENCES `vote_candidates`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_vote_person_ballots`("id", "user_id", "vote_id", "vote0", "vote1", "vote2") SELECT "id", "user_id", "vote_id", "vote0", "vote1", "vote2" FROM `vote_person_ballots`;--> statement-breakpoint
DROP TABLE `vote_person_ballots`;--> statement-breakpoint
ALTER TABLE `__new_vote_person_ballots` RENAME TO `vote_person_ballots`;--> statement-breakpoint
CREATE UNIQUE INDEX `vote_person_ballots_userId_voteId_unique` ON `vote_person_ballots` (`user_id`,`vote_id`);--> statement-breakpoint
CREATE TABLE `__new_votes` (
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
INSERT INTO `__new_votes`("id", "title", "description", "board", "is_person_vote", "is_secret", "is_join_enabled", "has_started", "is_closed", "is_published", "is_deleted", "created_by", "created_at") SELECT "id", "title", "description", "board", "is_person_vote", "is_secret", "is_join_enabled", "has_started", "is_closed", "is_published", "is_deleted", "created_by", "created_at" FROM `votes`;--> statement-breakpoint
DROP TABLE `votes`;--> statement-breakpoint
ALTER TABLE `__new_votes` RENAME TO `votes`;--> statement-breakpoint
CREATE TABLE `__new_vote_candidates` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`vote_id` integer NOT NULL,
	`candidate` text NOT NULL,
	FOREIGN KEY (`vote_id`) REFERENCES `votes`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_vote_candidates`("id", "vote_id", "candidate") SELECT "id", "vote_id", "candidate" FROM `vote_candidates`;--> statement-breakpoint
DROP TABLE `vote_candidates`;--> statement-breakpoint
ALTER TABLE `__new_vote_candidates` RENAME TO `vote_candidates`;--> statement-breakpoint
CREATE UNIQUE INDEX `vote_candidates_voteId_candidate_unique` ON `vote_candidates` (`vote_id`,`candidate`);