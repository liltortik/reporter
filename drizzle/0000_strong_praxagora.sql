CREATE TABLE `account_daily_metrics` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`project_id` text NOT NULL,
	`date` text NOT NULL,
	`spend` real DEFAULT 0 NOT NULL,
	`impressions` integer DEFAULT 0 NOT NULL,
	`reach` integer DEFAULT 0 NOT NULL,
	`clicks` integer DEFAULT 0 NOT NULL,
	`page_engagement` integer DEFAULT 0 NOT NULL,
	`video_views` integer DEFAULT 0 NOT NULL,
	`result_value` real,
	`result_type` text,
	`results_json` text,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `acct_daily_uniq` ON `account_daily_metrics` (`project_id`,`date`);--> statement-breakpoint
CREATE INDEX `acct_daily_proj_date_idx` ON `account_daily_metrics` (`project_id`,`date`);--> statement-breakpoint
CREATE TABLE `ad_metrics` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`project_id` text NOT NULL,
	`ad_id` text NOT NULL,
	`ad_name` text NOT NULL,
	`campaign_id` text NOT NULL,
	`thumbnail_url` text,
	`date` text NOT NULL,
	`spend` real DEFAULT 0 NOT NULL,
	`impressions` integer DEFAULT 0 NOT NULL,
	`clicks` integer DEFAULT 0 NOT NULL,
	`video_views` integer DEFAULT 0 NOT NULL,
	`result_value` real,
	`result_type` text,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ad_metrics_uniq` ON `ad_metrics` (`project_id`,`ad_id`,`date`);--> statement-breakpoint
CREATE INDEX `ad_metrics_proj_date_idx` ON `ad_metrics` (`project_id`,`date`);--> statement-breakpoint
CREATE TABLE `breakdown_snapshots` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`project_id` text NOT NULL,
	`dimension` text NOT NULL,
	`dimension_value` text NOT NULL,
	`range_since` text NOT NULL,
	`range_until` text NOT NULL,
	`spend` real DEFAULT 0 NOT NULL,
	`impressions` integer DEFAULT 0 NOT NULL,
	`reach` integer DEFAULT 0 NOT NULL,
	`clicks` integer DEFAULT 0 NOT NULL,
	`result_value` real,
	`result_type` text,
	`fetched_at` integer NOT NULL,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `breakdown_uniq` ON `breakdown_snapshots` (`project_id`,`dimension`,`dimension_value`,`range_since`,`range_until`);--> statement-breakpoint
CREATE INDEX `breakdown_proj_dim_idx` ON `breakdown_snapshots` (`project_id`,`dimension`);--> statement-breakpoint
CREATE TABLE `campaign_daily_metrics` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`project_id` text NOT NULL,
	`campaign_id` text NOT NULL,
	`campaign_name` text NOT NULL,
	`objective` text,
	`status` text,
	`date` text NOT NULL,
	`spend` real DEFAULT 0 NOT NULL,
	`impressions` integer DEFAULT 0 NOT NULL,
	`reach` integer DEFAULT 0 NOT NULL,
	`clicks` integer DEFAULT 0 NOT NULL,
	`page_engagement` integer DEFAULT 0 NOT NULL,
	`video_views` integer DEFAULT 0 NOT NULL,
	`result_value` real,
	`result_type` text,
	`results_json` text,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `camp_daily_uniq` ON `campaign_daily_metrics` (`project_id`,`campaign_id`,`date`);--> statement-breakpoint
CREATE INDEX `camp_daily_proj_date_idx` ON `campaign_daily_metrics` (`project_id`,`date`);--> statement-breakpoint
CREATE TABLE `projects` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`ad_account_id` text NOT NULL,
	`business_group` text,
	`access_token_override` text,
	`kpi_config` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `projects_ad_account_idx` ON `projects` (`ad_account_id`);--> statement-breakpoint
CREATE TABLE `sync_log` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`project_id` text NOT NULL,
	`started_at` integer NOT NULL,
	`finished_at` integer,
	`status` text NOT NULL,
	`trigger` text NOT NULL,
	`range_since` text,
	`range_until` text,
	`rows_written` integer,
	`error_message` text,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `sync_log_proj_idx` ON `sync_log` (`project_id`,`started_at`);