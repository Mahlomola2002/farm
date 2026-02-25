-- TiDB Cloud Database Schema for AgriSentry Sensor Data
-- Run this script in your TiDB Cloud console or MySQL client

CREATE DATABASE IF NOT EXISTS agrisentry;
USE agrisentry;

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
    INDEX idx_device_id (device_id)
);

-- Insert some sample data
INSERT INTO sensor_data (sensor_type, value, unit, location, farm_section, device_id) VALUES
('temperature', 24.5, '°C', 'North Field', 'A1', 'TEMP_001'),
('soil_moisture', 65.0, '%', 'North Field', 'A1', 'SOIL_001'),
('light', 850.0, 'lux', 'North Field', 'A1', 'LIGHT_001'),
('temperature', 32.1, '°C', 'South Field', 'B2', 'TEMP_002'),
('soil_moisture', 35.0, '%', 'South Field', 'B2', 'SOIL_002');
