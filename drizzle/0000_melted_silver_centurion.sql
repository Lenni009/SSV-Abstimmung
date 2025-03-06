CREATE TABLE `normal_votes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` text,
	`vote_id` integer NOT NULL,
	`agree` integer DEFAULT false NOT NULL,
	`disagree` integer DEFAULT false NOT NULL,
	`abstain` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`user_id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote_id`) REFERENCES `vote_data`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `normal_votes_userId_voteId_unique` ON `normal_votes` (`user_id`,`vote_id`);--> statement-breakpoint
CREATE TABLE `person_votes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` text,
	`vote_id` integer NOT NULL,
	`vote0` text,
	`vote1` text,
	`vote2` text,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`user_id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote_id`) REFERENCES `vote_data`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote0`) REFERENCES `vote_candidates`(`candidate`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote1`) REFERENCES `vote_candidates`(`candidate`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote2`) REFERENCES `vote_candidates`(`candidate`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `person_votes_userId_voteId_unique` ON `person_votes` (`user_id`,`vote_id`);--> statement-breakpoint
CREATE TABLE `user_votes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` text NOT NULL,
	`vote_id` integer NOT NULL,
	`is_connected` integer DEFAULT true NOT NULL,
	`is_entitled` integer DEFAULT false NOT NULL,
	`has_voted` integer DEFAULT false NOT NULL,
	`is_blocked` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`user_id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`vote_id`) REFERENCES `vote_data`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_votes_userId_voteId_unique` ON `user_votes` (`user_id`,`vote_id`);--> statement-breakpoint
CREATE TABLE `users` (
	`user_id` text PRIMARY KEY NOT NULL,
	`token` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_token_unique` ON `users` (`token`);--> statement-breakpoint
CREATE TABLE `vote_candidates` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`vote_id` integer NOT NULL,
	`candidate` text NOT NULL,
	FOREIGN KEY (`vote_id`) REFERENCES `vote_data`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `vote_candidates_voteId_candidate_unique` ON `vote_candidates` (`vote_id`,`candidate`);--> statement-breakpoint
CREATE TABLE `vote_data` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`board` text NOT NULL,
	`is_person_vote` integer NOT NULL,
	`is_secret` integer NOT NULL,
	`has_started` integer DEFAULT false NOT NULL,
	`is_closed` integer DEFAULT false NOT NULL,
	`created_by` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`created_by`) REFERENCES `users`(`user_id`) ON UPDATE no action ON DELETE no action
);
