-- CreateTable
CREATE TABLE `members` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `birthdate` DATE NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `roles` JSON NOT NULL,

    UNIQUE INDEX `idx_member_email_unique`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `teams` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `tournaments` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `makerID` INTEGER UNSIGNED NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `description` VARCHAR(191) NULL DEFAULT 'None',
    `game` VARCHAR(255) NOT NULL,
    `date` DATETIME(0) NOT NULL,
    `priceMoney` DECIMAL(65, 30) NULL DEFAULT 0,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `MemeberTournament` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `memberID` INTEGER UNSIGNED NOT NULL,
    `tournamentID` INTEGER UNSIGNED NOT NULL,
    `registrationDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `MemeberTeam` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `memberID` INTEGER UNSIGNED NOT NULL,
    `teamID` INTEGER UNSIGNED NOT NULL,
    `regDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `type` VARCHAR(255) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TeamTournament` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `teamID` INTEGER UNSIGNED NOT NULL,
    `tournamentID` INTEGER UNSIGNED NOT NULL,
    `registrationDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `tournaments` ADD CONSTRAINT `tournaments_makerID_fkey` FOREIGN KEY (`makerID`) REFERENCES `members`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MemeberTournament` ADD CONSTRAINT `MemeberTournament_memberID_fkey` FOREIGN KEY (`memberID`) REFERENCES `members`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MemeberTournament` ADD CONSTRAINT `MemeberTournament_tournamentID_fkey` FOREIGN KEY (`tournamentID`) REFERENCES `tournaments`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MemeberTeam` ADD CONSTRAINT `MemeberTeam_memberID_fkey` FOREIGN KEY (`memberID`) REFERENCES `members`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MemeberTeam` ADD CONSTRAINT `MemeberTeam_teamID_fkey` FOREIGN KEY (`teamID`) REFERENCES `teams`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TeamTournament` ADD CONSTRAINT `TeamTournament_teamID_fkey` FOREIGN KEY (`teamID`) REFERENCES `teams`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TeamTournament` ADD CONSTRAINT `TeamTournament_tournamentID_fkey` FOREIGN KEY (`tournamentID`) REFERENCES `tournaments`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
