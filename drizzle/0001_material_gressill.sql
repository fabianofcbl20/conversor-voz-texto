CREATE TABLE `transcriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`audioUrl` text,
	`audioFileKey` text,
	`originalText` text NOT NULL,
	`correctedText` text NOT NULL,
	`templateType` enum('academico','juridico','corporativo','jornalistico','geral') NOT NULL DEFAULT 'geral',
	`language` varchar(10) NOT NULL DEFAULT 'pt-BR',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `transcriptions_id` PRIMARY KEY(`id`)
);
