-- Initialize database and Employee table for the project
-- Run with: mysql -u root -p < init_db.sql   (from backend folder)

CREATE DATABASE IF NOT EXISTS employee_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE employee_db;

CREATE TABLE IF NOT EXISTS Employee (
  emp_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  phone VARCHAR(40),
  email VARCHAR(150),
  address TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Example row (optional)
INSERT INTO Employee (name, phone, email, address)
VALUES ('John Doe', '1234567890', 'john@example.com', '123 Main St')
ON DUPLICATE KEY UPDATE name = VALUES(name);
