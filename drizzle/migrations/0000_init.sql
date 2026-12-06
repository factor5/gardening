CREATE TABLE `activity` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`type` text DEFAULT 'other' NOT NULL,
	`date_text` text,
	`date_from` text NOT NULL,
	`date_to` text NOT NULL,
	`note` text,
	`needs_review` integer DEFAULT false NOT NULL,
	`source_key` text,
	`source_text` text,
	`doc_anchor` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `activity_source_key_unique` ON `activity` (`source_key`);--> statement-breakpoint
CREATE INDEX `activity_date` ON `activity` (`date_from`);--> statement-breakpoint
CREATE TABLE `activity_product` (
	`activity_id` integer NOT NULL,
	`product_id` integer NOT NULL,
	`dose` text,
	PRIMARY KEY(`activity_id`, `product_id`),
	FOREIGN KEY (`activity_id`) REFERENCES `activity`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`product_id`) REFERENCES `product`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `activity_target` (
	`activity_id` integer NOT NULL,
	`target_type` text NOT NULL,
	`target_id` integer NOT NULL,
	`target_key` text DEFAULT '' NOT NULL,
	PRIMARY KEY(`activity_id`, `target_type`, `target_id`, `target_key`),
	FOREIGN KEY (`activity_id`) REFERENCES `activity`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `activity_target_target` ON `activity_target` (`target_type`,`target_id`);--> statement-breakpoint
CREATE TABLE `alias` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`target_type` text NOT NULL,
	`target_id` integer NOT NULL,
	`alias` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `alias_unique` ON `alias` (`target_type`,`target_id`,`alias`);--> statement-breakpoint
CREATE TABLE `location` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`parent_id` integer,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`source_key` text,
	`source_text` text,
	`doc_anchor` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `location_source_key_unique` ON `location` (`source_key`);--> statement-breakpoint
CREATE TABLE `note` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`body` text DEFAULT '' NOT NULL,
	`tags` text,
	`source` text,
	`source_key` text,
	`source_text` text,
	`doc_anchor` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `note_source_key_unique` ON `note` (`source_key`);--> statement-breakpoint
CREATE TABLE `note_link` (
	`note_id` integer NOT NULL,
	`target_type` text NOT NULL,
	`target_id` integer NOT NULL,
	`target_key` text DEFAULT '' NOT NULL,
	PRIMARY KEY(`note_id`, `target_type`, `target_id`, `target_key`),
	FOREIGN KEY (`note_id`) REFERENCES `note`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `note_link_target` ON `note_link` (`target_type`,`target_id`);--> statement-breakpoint
CREATE TABLE `plant` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`species_id` integer NOT NULL,
	`variety_id` integer,
	`label` text,
	`quantity` integer DEFAULT 1 NOT NULL,
	`location_id` integer,
	`planted_text` text,
	`planted_from` text,
	`planted_to` text,
	`source` text,
	`price` real,
	`currency` text,
	`order_ref` text,
	`link` text,
	`rootstock` text,
	`notes` text,
	`status` text DEFAULT 'active' NOT NULL,
	`status_date` text,
	`status_reason` text,
	`source_key` text,
	`source_text` text,
	`doc_anchor` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	FOREIGN KEY (`species_id`) REFERENCES `species`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`variety_id`) REFERENCES `variety`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`location_id`) REFERENCES `location`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `plant_source_key_unique` ON `plant` (`source_key`);--> statement-breakpoint
CREATE INDEX `plant_species` ON `plant` (`species_id`);--> statement-breakpoint
CREATE INDEX `plant_location` ON `plant` (`location_id`);--> statement-breakpoint
CREATE TABLE `product` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`kind` text DEFAULT 'other' NOT NULL,
	`active_ingredients` text,
	`moa_group` text,
	`targets` text,
	`dose` text,
	`waiting_days` integer,
	`notes` text,
	`details_url` text,
	`details_checked_on` text,
	`details_method` text DEFAULT 'manual' NOT NULL,
	`source_key` text,
	`source_text` text,
	`doc_anchor` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `product_name_unique` ON `product` (`name`);--> statement-breakpoint
CREATE UNIQUE INDEX `product_source_key_unique` ON `product` (`source_key`);--> statement-breakpoint
CREATE TABLE `review_item` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`source_key` text NOT NULL,
	`source_text` text NOT NULL,
	`doc_anchor` text,
	`kind` text NOT NULL,
	`reason` text NOT NULL,
	`proposal` text,
	`status` text DEFAULT 'open' NOT NULL,
	`decided_at` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `review_item_source_key_unique` ON `review_item` (`source_key`);--> statement-breakpoint
CREATE TABLE `species` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`latin_name` text,
	`category` text DEFAULT 'other' NOT NULL,
	`description` text,
	`source_key` text,
	`source_text` text,
	`doc_anchor` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `species_name_unique` ON `species` (`name`);--> statement-breakpoint
CREATE UNIQUE INDEX `species_source_key_unique` ON `species` (`source_key`);--> statement-breakpoint
CREATE TABLE `variety` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`species_id` integer NOT NULL,
	`name` text NOT NULL,
	`ripening` text,
	`traits` text,
	`links` text,
	`source_key` text,
	`source_text` text,
	`doc_anchor` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	FOREIGN KEY (`species_id`) REFERENCES `species`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `variety_source_key_unique` ON `variety` (`source_key`);--> statement-breakpoint
CREATE UNIQUE INDEX `variety_species_name` ON `variety` (`species_id`,`name`);