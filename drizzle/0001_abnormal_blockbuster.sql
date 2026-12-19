CREATE TABLE `erp_fabric_ledger` (
	`id` int AUTO_INCREMENT NOT NULL,
	`rowNo` int,
	`date` varchar(32),
	`type` varchar(32),
	`poNo` varchar(128),
	`fabricType` varchar(128),
	`gsm` int,
	`fiber` varchar(128),
	`lotNo` varchar(64),
	`vendor` varchar(128),
	`chalanNo` varchar(64),
	`issuedKg` decimal(14,2),
	`returnedKg` decimal(14,2),
	`remarks` text,
	`producedKg` decimal(14,2),
	`issuedTotalKg` decimal(14,2),
	`returnedTotalKg` decimal(14,2),
	`balanceKg` decimal(14,2),
	`status` varchar(128),
	CONSTRAINT `erp_fabric_ledger_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `erp_greige_stock` (
	`id` int AUTO_INCREMENT NOT NULL,
	`poNo` varchar(128) NOT NULL,
	`buyer` varchar(128),
	`fabricType` varchar(128),
	`gsm` int,
	`requiredKg` decimal(14,2),
	`producedKg` decimal(14,2),
	`extraKg` decimal(14,2),
	`issuedToDyeKg` decimal(14,2),
	`returnedKg` decimal(14,2),
	`balanceKg` decimal(14,2),
	`productionPct` decimal(8,4),
	`issuedPct` decimal(8,4),
	`status` varchar(128),
	`delivery` varchar(32),
	`alert` varchar(255),
	CONSTRAINT `erp_greige_stock_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `erp_import_batches` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sourceFile` varchar(255) NOT NULL,
	`importedAt` varchar(40) NOT NULL,
	`sheetCount` int NOT NULL,
	`rawCells` int NOT NULL,
	`formulaErrors` int NOT NULL,
	`recordCounts` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `erp_import_batches_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `erp_machines` (
	`id` int AUTO_INCREMENT NOT NULL,
	`machineNo` int NOT NULL,
	`category` varchar(128),
	`gauge` int,
	`dia` decimal(8,2),
	`specification` varchar(128),
	CONSTRAINT `erp_machines_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `erp_orders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`poNo` varchar(128) NOT NULL,
	`buyer` varchar(128),
	`styleArticle` varchar(255),
	`recipeCode` varchar(255),
	`fabricType` varchar(128),
	`gsm` int,
	`fiber` varchar(128),
	`color` varchar(64),
	`totalPcs` int,
	`fabricRequiredKg` decimal(14,2),
	`yarnBagsRequired` decimal(14,2),
	`orderDate` varchar(32),
	`deliveryDate` varchar(32),
	`status` varchar(64) NOT NULL,
	`notes` text,
	CONSTRAINT `erp_orders_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `erp_production` (
	`id` int AUTO_INCREMENT NOT NULL,
	`rowNo` int,
	`date` varchar(32),
	`shift` varchar(32),
	`operator` varchar(128),
	`machineNo` int,
	`poNo` varchar(128),
	`fabricType` varchar(128),
	`kgProduced` decimal(14,2),
	`rate` decimal(12,2),
	`amount` decimal(14,2),
	`cumulativeKg` decimal(14,2),
	`requiredKg` decimal(14,2),
	`balanceKg` decimal(14,2),
	`alert` varchar(128),
	CONSTRAINT `erp_production_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `erp_recipes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(255) NOT NULL,
	`mainBrand` varchar(128),
	`rate` decimal(12,2),
	`fabricType` varchar(128),
	`gsm` int,
	`content` varchar(128),
	`yarns` text NOT NULL,
	CONSTRAINT `erp_recipes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `erp_salary_summary` (
	`id` int AUTO_INCREMENT NOT NULL,
	`operator` varchar(128) NOT NULL,
	`shift` varchar(32),
	`workingDays` decimal(10,2),
	`totalKg` decimal(14,2),
	`totalWages` decimal(14,2),
	`arrears` decimal(14,2),
	`deductions` decimal(14,2),
	`netAmount` decimal(14,2),
	`advance` decimal(14,2),
	`balance` decimal(14,2),
	CONSTRAINT `erp_salary_summary_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `erp_yarn_ledger` (
	`id` int AUTO_INCREMENT NOT NULL,
	`transactionUuid` varchar(64),
	`rowNo` int,
	`date` varchar(32),
	`direction` varchar(32),
	`receivingChalan` varchar(64),
	`poNo` varchar(128),
	`yarnCount` varchar(128),
	`brand` varchar(128),
	`bags` decimal(14,2),
	`kg` decimal(14,2),
	`lotNo` varchar(64),
	`machineNo` int,
	`fabricType` varchar(128),
	`contractNo` varchar(128),
	`yarnMill` varchar(128),
	`contractBags` decimal(14,2),
	`contractStatus` varchar(64),
	CONSTRAINT `erp_yarn_ledger_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `erp_yarn_requirements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`poNo` varchar(128) NOT NULL,
	`slot` varchar(16),
	`buyer` varchar(128),
	`fabricType` varchar(128),
	`yarnCount` varchar(128),
	`yarnBrand` varchar(128),
	`yarnPercent` decimal(8,4),
	`bagsRequired` decimal(14,2),
	`kgRequired` decimal(14,2),
	`bagsIssued` decimal(14,2),
	`balanceBags` decimal(14,2),
	`status` varchar(128),
	CONSTRAINT `erp_yarn_requirements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `erp_yarn_stock` (
	`id` int AUTO_INCREMENT NOT NULL,
	`yarnCount` varchar(128),
	`brand` varchar(128),
	`balanceBags` decimal(14,2),
	`stockKg` decimal(14,2),
	`receivedBags` decimal(14,2),
	`issuedBags` decimal(14,2),
	`status` varchar(64),
	`contractBags` decimal(14,2),
	`receivedVsContract` decimal(14,2),
	`contractBalance` decimal(14,2),
	CONSTRAINT `erp_yarn_stock_id` PRIMARY KEY(`id`)
);
