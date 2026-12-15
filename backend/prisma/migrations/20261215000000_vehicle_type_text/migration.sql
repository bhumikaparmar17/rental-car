-- Vehicle type becomes free text so that the admin can add new types.
-- AlterTable
ALTER TABLE `vehicle` MODIFY `type` VARCHAR(50) NOT NULL;

-- The old enum stored codes; the text column stores the label shown to users.
UPDATE `vehicle` SET `type` = 'Executive Sedan' WHERE `type` = 'EXECUTIVE_SEDAN';
UPDATE `vehicle` SET `type` = 'Sedan' WHERE `type` = 'SEDAN';
