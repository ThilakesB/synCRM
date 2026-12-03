-- Run this ONCE against your master database (e.g. app_master)
-- before anyone registers. This table just points to each
-- tenant's own database — it holds no business data.

CREATE TABLE IF NOT EXISTS organizations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  company_name VARCHAR(150) NOT NULL,
  domain_id VARCHAR(100) NOT NULL UNIQUE,
  db_name VARCHAR(150) NOT NULL,
  org_size VARCHAR(50),
  branch_type VARCHAR(30),
  website VARCHAR(255),
  industry VARCHAR(100),
  address VARCHAR(255),
  gst_number VARCHAR(50),
  description TEXT,
  status VARCHAR(30) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
