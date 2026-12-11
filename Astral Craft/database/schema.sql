CREATE DATABASE IF NOT EXISTS astralcraft_store
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE astralcraft_store;

CREATE TABLE players (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nickname VARCHAR(24) NOT NULL UNIQUE,
    edition ENUM('JAVA', 'BEDROCK') NOT NULL DEFAULT 'JAVA',
    total_spent DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE packages (
    id VARCHAR(50) PRIMARY KEY,
    category VARCHAR(32) NOT NULL,
    title VARCHAR(100) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    command_template VARCHAR(255) NOT NULL
);

CREATE TABLE orders (
    id VARCHAR(16) PRIMARY KEY,
    player_id INT NOT NULL,
    coupon_code VARCHAR(24) NULL,
    total_paid DECIMAL(10, 2) NOT NULL,
    status ENUM('PENDING', 'COMPLETED', 'DELIVERED') NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (player_id) REFERENCES players(id)
);