-- Interactive STEM Lab
-- MySQL 8+ / MariaDB 10.5+
-- Indexes cover foreign keys, login lookups, and time-ordered history.

SET NAMES utf8mb4;
SET time_zone = '+00:00';

CREATE TABLE IF NOT EXISTS roles (
  id TINYINT UNSIGNED NOT NULL,
  slug VARCHAR(32) NOT NULL,
  name VARCHAR(64) NOT NULL,
  description VARCHAR(255) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_roles_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS permissions (
  id SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code VARCHAR(64) NOT NULL,
  description VARCHAR(255) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_permissions_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id TINYINT UNSIGNED NOT NULL,
  permission_id SMALLINT UNSIGNED NOT NULL,
  PRIMARY KEY (role_id, permission_id),
  CONSTRAINT fk_rp_role FOREIGN KEY (role_id) REFERENCES roles (id) ON DELETE CASCADE,
  CONSTRAINT fk_rp_permission FOREIGN KEY (permission_id) REFERENCES permissions (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  email VARCHAR(255) NOT NULL,
  username VARCHAR(24) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  display_name VARCHAR(80) NOT NULL,
  role_id TINYINT UNSIGNED NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  last_login_at DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  UNIQUE KEY uq_users_username (username),
  KEY idx_users_role (role_id),
  KEY idx_users_created (created_at),
  KEY idx_users_active (is_active),
  CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS presets (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  simulation VARCHAR(32) NOT NULL,
  name VARCHAR(60) NOT NULL,
  params JSON NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_presets_user_sim (user_id, simulation),
  KEY idx_presets_updated (updated_at),
  CONSTRAINT fk_presets_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT chk_presets_sim CHECK (simulation IN ('projectile', 'orbital', 'gas', 'sort', 'search', 'slope', 'bounce', 'energy', 'spring', 'collision'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS runs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NULL,
  simulation VARCHAR(32) NOT NULL,
  params JSON NOT NULL,
  results JSON NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_runs_user_created (user_id, created_at),
  KEY idx_runs_simulation_created (simulation, created_at),
  CONSTRAINT fk_runs_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL,
  CONSTRAINT chk_runs_sim CHECK (simulation IN ('projectile', 'orbital', 'gas', 'sort', 'search', 'slope', 'bounce', 'energy', 'spring', 'collision'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS login_attempts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  email VARCHAR(255) NOT NULL,
  ip_address VARCHAR(45) NOT NULL,
  success TINYINT(1) NOT NULL,
  attempted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_login_email_time (email, attempted_at),
  KEY idx_login_ip_time (ip_address, attempted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS throttle_events (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  action_key VARCHAR(64) NOT NULL,
  ip_address VARCHAR(45) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_throttle_lookup (action_key, ip_address, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS consent_records (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  subject_key CHAR(36) NOT NULL,
  user_id INT UNSIGNED NULL,
  necessary TINYINT(1) NOT NULL DEFAULT 1,
  preferences TINYINT(1) NOT NULL DEFAULT 0,
  analytics TINYINT(1) NOT NULL DEFAULT 0,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_consent_subject (subject_key),
  KEY idx_consent_user (user_id),
  KEY idx_consent_updated (updated_at),
  CONSTRAINT fk_consent_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS php_sessions (
  id VARCHAR(128) NOT NULL,
  payload MEDIUMTEXT NOT NULL,
  last_activity INT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  KEY idx_sessions_activity (last_activity)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS request_metrics (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  route VARCHAR(120) NOT NULL,
  method VARCHAR(8) NOT NULL,
  status_code SMALLINT UNSIGNED NOT NULL,
  duration_ms DECIMAL(10,2) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_metrics_created (created_at),
  KEY idx_metrics_route_created (route, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO roles (id, slug, name, description) VALUES
  (1, 'student', 'Student', 'Run laboratories, save presets, and review personal history'),
  (2, 'admin', 'Administrator', 'Manage members and inspect lab-wide activity'),
  (3, 'teacher', 'Teacher', 'Open a class, post a job, and keep the marking record');

INSERT IGNORE INTO permissions (code, description) VALUES
  ('presets.write', 'Create and delete own simulation presets'),
  ('runs.write', 'Log simulation runs'),
  ('runs.read_own', 'Read own run history'),
  ('runs.read_all', 'Read every member run history'),
  ('users.manage', 'Activate, deactivate, and review member accounts'),
  ('metrics.read', 'View latency and throughput summaries'),
  ('class.manage', 'Open a class and keep its marking record');

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p
WHERE r.slug = 'student'
  AND p.code IN ('presets.write', 'runs.write', 'runs.read_own');

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p
WHERE r.slug = 'teacher'
  AND p.code IN ('presets.write', 'runs.write', 'runs.read_own', 'class.manage');

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p
WHERE r.slug = 'admin';

UPDATE users AS learner
INNER JOIN classes AS owned_class ON owned_class.owner_id = learner.id
INNER JOIN roles AS teacher_role ON teacher_role.slug = 'teacher'
INNER JOIN roles AS student_role ON student_role.id = learner.role_id AND student_role.slug = 'student'
SET learner.role_id = teacher_role.id;

CREATE TABLE IF NOT EXISTS classes (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  owner_id INT UNSIGNED NOT NULL,
  name VARCHAR(80) NOT NULL,
  join_code CHAR(6) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_classes_code (join_code),
  KEY idx_classes_owner (owner_id, created_at),
  CONSTRAINT fk_classes_owner FOREIGN KEY (owner_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS class_members (
  class_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NOT NULL,
  joined_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (class_id, user_id),
  KEY idx_class_members_user (user_id),
  CONSTRAINT fk_members_class FOREIGN KEY (class_id) REFERENCES classes (id) ON DELETE CASCADE,
  CONSTRAINT fk_members_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS assignments (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  class_id INT UNSIGNED NOT NULL,
  lab_id VARCHAR(32) NOT NULL,
  title VARCHAR(80) NOT NULL,
  brief VARCHAR(400) NOT NULL,
  metric VARCHAR(32) NOT NULL,
  target_min DOUBLE NULL,
  target_max DOUBLE NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_assignments_class (class_id, created_at),
  CONSTRAINT fk_assignments_class FOREIGN KEY (class_id) REFERENCES classes (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS submissions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  assignment_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NOT NULL,
  display_name VARCHAR(80) NOT NULL,
  prediction DOUBLE NULL,
  result_value DOUBLE NOT NULL,
  residual DOUBLE NULL,
  seed INT UNSIGNED NULL,
  verdict VARCHAR(16) NOT NULL,
  notebook_json MEDIUMTEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_submissions_once (assignment_id, user_id),
  KEY idx_submissions_user (user_id),
  CONSTRAINT fk_submissions_assignment FOREIGN KEY (assignment_id) REFERENCES assignments (id) ON DELETE CASCADE,
  CONSTRAINT fk_submissions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS prediction_seals (
  assignment_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NOT NULL,
  prediction DOUBLE NOT NULL,
  sealed_at DATETIME NOT NULL,
  PRIMARY KEY (assignment_id, user_id),
  CONSTRAINT fk_seals_assignment FOREIGN KEY (assignment_id) REFERENCES assignments (id) ON DELETE CASCADE,
  CONSTRAINT fk_seals_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS marking_events (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  class_id INT UNSIGNED NOT NULL,
  assignment_id INT UNSIGNED NULL,
  user_id INT UNSIGNED NOT NULL,
  kind VARCHAR(16) NOT NULL,
  note VARCHAR(160) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_events_class (class_id, id),
  CONSTRAINT fk_events_class FOREIGN KEY (class_id) REFERENCES classes (id) ON DELETE CASCADE,
  CONSTRAINT fk_events_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS assignment_seeds (
  assignment_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NOT NULL,
  seed INT UNSIGNED NOT NULL,
  PRIMARY KEY (assignment_id, user_id),
  CONSTRAINT fk_seeds_assignment FOREIGN KEY (assignment_id) REFERENCES assignments (id) ON DELETE CASCADE,
  CONSTRAINT fk_seeds_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE classes ADD COLUMN paused TINYINT(1) NOT NULL DEFAULT 0;
ALTER TABLE classes ADD COLUMN anonymize TINYINT(1) NOT NULL DEFAULT 0;
ALTER TABLE assignments ADD COLUMN door VARCHAR(8) NOT NULL DEFAULT 'course';
ALTER TABLE assignments ADD COLUMN max_attempts TINYINT UNSIGNED NOT NULL DEFAULT 0;
ALTER TABLE assignments ADD COLUMN scoring VARCHAR(8) NOT NULL DEFAULT 'latest';
ALTER TABLE submissions ADD COLUMN attempt_count INT UNSIGNED NOT NULL DEFAULT 1;
ALTER TABLE submissions ADD COLUMN revision_open TINYINT(1) NOT NULL DEFAULT 0;
ALTER TABLE assignments ADD COLUMN week_no TINYINT UNSIGNED NULL;
ALTER TABLE assignments ADD COLUMN idea_key VARCHAR(24) NULL;
ALTER TABLE prediction_seals ADD COLUMN idea VARCHAR(24) NULL;

ALTER TABLE presets DROP CONSTRAINT chk_presets_sim;
ALTER TABLE presets ADD CONSTRAINT chk_presets_sim CHECK (simulation IN ('projectile', 'orbital', 'gas', 'sort', 'search', 'slope', 'bounce', 'energy', 'spring', 'collision'));
ALTER TABLE runs DROP CONSTRAINT chk_runs_sim;
ALTER TABLE runs ADD CONSTRAINT chk_runs_sim CHECK (simulation IN ('projectile', 'orbital', 'gas', 'sort', 'search', 'slope', 'bounce', 'energy', 'spring', 'collision'));

INSERT INTO marking_events (class_id, assignment_id, user_id, kind, note, created_at)
SELECT prior.class_id, prior.assignment_id, prior.user_id, 'handin', prior.note, prior.created_at
FROM (
  SELECT a.class_id, s.assignment_id, s.user_id, CONCAT('Recorded hand-in ', ROUND(s.result_value, 6), '.') AS note, s.created_at
  FROM submissions s
  JOIN assignments a ON a.id = s.assignment_id
  LEFT JOIN marking_events e ON e.assignment_id = s.assignment_id AND e.user_id = s.user_id AND e.kind = 'handin'
  WHERE e.id IS NULL
) AS prior;

INSERT INTO marking_events (class_id, assignment_id, user_id, kind, note, created_at)
SELECT prior.class_id, prior.assignment_id, prior.user_id, 'seal', prior.note, prior.sealed_at
FROM (
  SELECT a.class_id, p.assignment_id, p.user_id, CONCAT('Sealed ', ROUND(p.prediction, 6), '.') AS note, p.sealed_at
  FROM prediction_seals p
  JOIN assignments a ON a.id = p.assignment_id
  LEFT JOIN marking_events e ON e.assignment_id = p.assignment_id AND e.user_id = p.user_id AND e.kind = 'seal'
  WHERE e.id IS NULL
) AS prior;
