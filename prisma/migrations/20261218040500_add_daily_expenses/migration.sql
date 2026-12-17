-- CreateTable
CREATE TABLE `Expense` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(180) NOT NULL,
    `category` ENUM('SPAWN_SEEDS', 'SUBSTRATE_STRAW', 'PACKAGING', 'LABOR_WAGES', 'ELECTRICITY_WATER', 'TRANSPORT_DELIVERY', 'MAINTENANCE', 'EQUIPMENT', 'MISCELLANEOUS') NOT NULL DEFAULT 'MISCELLANEOUS',
    `amount` DECIMAL(10, 2) NOT NULL,
    `quantity` DECIMAL(10, 2) NULL,
    `unit` VARCHAR(30) NULL,
    `expenseDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `paymentMode` VARCHAR(40) NULL,
    `notes` TEXT NULL,
    `recordedBy` VARCHAR(120) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Expense_expenseDate_idx`(`expenseDate`),
    INDEX `Expense_category_idx`(`category`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
