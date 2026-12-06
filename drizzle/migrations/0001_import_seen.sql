CREATE TABLE `import_seen` (
	`source_key` text PRIMARY KEY NOT NULL,
	`seen_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL
);
