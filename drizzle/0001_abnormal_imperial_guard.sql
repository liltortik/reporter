CREATE TABLE `instagram_daily_metrics` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`project_id` text NOT NULL,
	`date` text NOT NULL,
	`followers_count` integer,
	`media_count` integer,
	`reach` integer DEFAULT 0 NOT NULL,
	`total_interactions` integer DEFAULT 0 NOT NULL,
	`accounts_engaged` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ig_daily_uniq` ON `instagram_daily_metrics` (`project_id`,`date`);--> statement-breakpoint
CREATE INDEX `ig_daily_proj_date_idx` ON `instagram_daily_metrics` (`project_id`,`date`);--> statement-breakpoint
ALTER TABLE `projects` ADD `instagram_user_id` text;