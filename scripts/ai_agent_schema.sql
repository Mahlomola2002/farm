-- AI Agent Database Schema Extension for AgriSentry
-- This extends the existing sensor_data table with AI agent functionality

USE agrisentry;

-- Actions log table for tracking AI agent decisions and IoT commands
CREATE TABLE IF NOT EXISTS actions_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    action_type VARCHAR(100) NOT NULL,
    trigger_condition TEXT NOT NULL,
    target_device VARCHAR(100) DEFAULT NULL,
    farm_section VARCHAR(50) DEFAULT NULL,
    parameters JSON DEFAULT NULL,
    status ENUM('pending', 'executing', 'completed', 'failed') DEFAULT 'pending',
    result_message TEXT DEFAULT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    executed_at TIMESTAMP NULL DEFAULT NULL,
    INDEX idx_action_type (action_type),
    INDEX idx_status (status),
    INDEX idx_timestamp (timestamp),
    INDEX idx_farm_section (farm_section)
);

-- Agent rules table for storing automation thresholds and conditions
CREATE TABLE IF NOT EXISTS agent_rules (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    rule_name VARCHAR(100) NOT NULL UNIQUE,
    sensor_type VARCHAR(50) NOT NULL,
    condition_operator ENUM('>', '<', '>=', '<=', '=', '!=') NOT NULL,
    threshold_value DECIMAL(10,2) NOT NULL,
    action_type VARCHAR(100) NOT NULL,
    target_device VARCHAR(100) DEFAULT NULL,
    farm_section VARCHAR(50) DEFAULT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    priority INT DEFAULT 1,
    cooldown_minutes INT DEFAULT 30,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_sensor_type (sensor_type),
    INDEX idx_is_active (is_active)
);

-- Reports table for storing generated AI reports
CREATE TABLE IF NOT EXISTS reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    report_type ENUM('daily', 'weekly', 'monthly', 'alert') NOT NULL,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    summary TEXT DEFAULT NULL,
    farm_sections JSON DEFAULT NULL,
    data_period_start TIMESTAMP NOT NULL,
    data_period_end TIMESTAMP NOT NULL,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    sent_notifications JSON DEFAULT NULL,
    INDEX idx_report_type (report_type),
    INDEX idx_generated_at (generated_at)
);

-- Insert default automation rules
INSERT INTO agent_rules (rule_name, sensor_type, condition_operator, threshold_value, action_type, target_device, farm_section, priority) VALUES
('Low Soil Moisture Alert', 'soil_moisture', '<', 30.0, 'irrigation_on', 'IRRIGATION_001', 'A1', 1),
('High Temperature Cooling', 'temperature', '>', 35.0, 'cooling_on', 'FAN_001', 'A1', 2),
('Low Temperature Heating', 'temperature', '<', 15.0, 'heating_on', 'HEATER_001', 'A1', 2),
('Optimal Soil Moisture Stop', 'soil_moisture', '>', 70.0, 'irrigation_off', 'IRRIGATION_001', 'A1', 1);

-- Insert sample actions log data
INSERT INTO actions_log (action_type, trigger_condition, target_device, farm_section, status, result_message) VALUES
('irrigation_on', 'soil_moisture < 30% in section A1', 'IRRIGATION_001', 'A1', 'completed', 'Irrigation system activated successfully'),
('cooling_on', 'temperature > 35°C in greenhouse B2', 'FAN_001', 'B2', 'completed', 'Cooling fan activated'),
('generate_report', 'daily_report_scheduled', NULL, NULL, 'completed', 'Daily farm report generated and sent');
