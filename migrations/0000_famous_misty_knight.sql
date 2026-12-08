CREATE TABLE `activity` (
	`id` text PRIMARY KEY NOT NULL,
	`team` text NOT NULL,
	`actor` text NOT NULL,
	`name` text NOT NULL,
	`action` text NOT NULL,
	`details` text NOT NULL,
	`created` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `blocks` (
	`actor` text NOT NULL,
	`target` text NOT NULL,
	PRIMARY KEY(`actor`, `target`)
);
--> statement-breakpoint
CREATE TABLE `bookings` (
	`id` text PRIMARY KEY NOT NULL,
	`sender` text NOT NULL,
	`receiver` text NOT NULL,
	`course` text NOT NULL,
	`slot` text NOT NULL,
	`location` text NOT NULL,
	`goal` text NOT NULL,
	`status` text NOT NULL,
	`created` text NOT NULL,
	`updated` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `meetings` (
	`id` text PRIMARY KEY NOT NULL,
	`team` text NOT NULL,
	`title` text NOT NULL,
	`held` text NOT NULL,
	`attendees` text NOT NULL,
	`notes` text NOT NULL,
	`author` text NOT NULL,
	`created` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `members` (
	`team` text NOT NULL,
	`user` text NOT NULL,
	`name` text NOT NULL,
	`joined` text NOT NULL,
	PRIMARY KEY(`team`, `user`)
);
--> statement-breakpoint
CREATE TABLE `profiles` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`program` text NOT NULL,
	`course` text NOT NULL,
	`intent` text NOT NULL,
	`style` text NOT NULL,
	`goal` text NOT NULL,
	`slots` text NOT NULL,
	`visible` integer DEFAULT 1 NOT NULL,
	`updated` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `reservations` (
	`user` text NOT NULL,
	`slot` text NOT NULL,
	`booking` text NOT NULL,
	PRIMARY KEY(`user`, `slot`)
);
--> statement-breakpoint
CREATE TABLE `tasks` (
	`id` text PRIMARY KEY NOT NULL,
	`team` text NOT NULL,
	`title` text NOT NULL,
	`owner` text NOT NULL,
	`due` text NOT NULL,
	`status` text NOT NULL,
	`evidence` text NOT NULL,
	`created` text NOT NULL,
	`updated` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `teams` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`owner` text NOT NULL,
	`code` text NOT NULL,
	`created` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `teams_code_unique` ON `teams` (`code`);