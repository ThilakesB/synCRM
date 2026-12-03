-- Run this in u926963401_travel (your existing main DB, now acting
-- as the master registry too).

ALTER TABLE organizations ADD COLUMN IF NOT EXISTS db_name VARCHAR(150) NULL;

CREATE TABLE IF NOT EXISTS db_pool (
  db_name VARCHAR(150) NOT NULL PRIMARY KEY,
  allocated TINYINT(1) NOT NULL DEFAULT 0,
  domain_id VARCHAR(100) NULL,
  allocated_at TIMESTAMP NULL
);

-- After creating each pool database in hPanel and granting your
-- existing DB user ALL PRIVILEGES on it, register it here:
-- INSERT INTO db_pool (db_name) VALUES ('u926963401_org01');
-- INSERT INTO db_pool (db_name) VALUES ('u926963401_org02');
-- ... repeat for every pre-created database
