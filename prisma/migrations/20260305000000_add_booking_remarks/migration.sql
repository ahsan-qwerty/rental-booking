-- Add per-role remarks to booking workflow
ALTER TABLE `booking`
  ADD COLUMN `reviewer_remark` TEXT NULL AFTER `total_cost`,
  ADD COLUMN `admin_remark` TEXT NULL AFTER `reviewer_remark`,
  ADD COLUMN `superadmin_remark` TEXT NULL AFTER `admin_remark`;

