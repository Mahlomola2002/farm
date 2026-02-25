-- TiDB Cloud Database Setup for Farm Monitoring System
-- Run this script in your TiDB Cloud console to create all necessary tables

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS agrisentry;
USE agrisentry;

-- Drop existing tables if they exist (for clean setup)
DROP TABLE IF EXISTS reports;
DROP TABLE IF EXISTS sensor_data;

-- Sensor data table for storing IoT sensor readings
CREATE TABLE sensor_data (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    sensor_type VARCHAR(50) NOT NULL,
    value DECIMAL(10,2) NOT NULL,
    unit VARCHAR(10) DEFAULT NULL,
    location VARCHAR(100) DEFAULT NULL,
    farm_section VARCHAR(50) DEFAULT NULL,
    device_id VARCHAR(100) DEFAULT NULL,
    quality_score DECIMAL(3,2) DEFAULT 1.00,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_sensor_type (sensor_type),
    INDEX idx_timestamp (timestamp),
    INDEX idx_device_id (device_id),
    INDEX idx_location (location),
    INDEX idx_farm_section (farm_section)
);

-- Reports table for storing generated reports
CREATE TABLE reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    stakeholder_type VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'generated',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_stakeholder_type (stakeholder_type),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
);
