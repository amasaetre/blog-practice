ALTER TABLE `articles` ADD `author_id` integer REFERENCES `users`(`id`) ON DELETE set null;
