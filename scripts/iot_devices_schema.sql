-- IoT Devices and Commands Schema for AgriSentry
-- This extends the database with IoT device management capabilities

USE agrisentry;

-- IoT devices table for managing farm equipment
CREATE TABLE IF NOT EXISTS iot_devices (
    id VARCHAR(100) PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    type ENUM('irrigation', 'heating', 'cooling', 'co2_injector', 'ventilation', 'lighting') NOT NULL,
    farm_section VARCHAR(50) NOT NULL,
    status ENUM('online', 'offline', 'maintenance') DEFAULT 'online',
    endpoint_url VARCHAR(500) DEFAULT NULL,
    device_model VARCHAR(100) DEFAULT NULL,
    firmware_version VARCHAR(50) DEFAULT NULL,
    last_command VARCHAR(100) DEFAULT NULL,
    last_response TEXT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_type (type),
    INDEX idx_farm_section (farm_section),
    INDEX idx_status (status)
);

-- Device commands log for tracking all IoT commands
CREATE TABLE IF NOT EXISTS device_commands_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    device_id VARCHAR(100) NOT NULL,
    action VARCHAR(50) NOT NULL,
    parameters JSON DEFAULT NULL,
    success BOOLEAN NOT NULL,
    status VARCHAR(50) NOT NULL,
    message TEXT DEFAULT NULL,
    response_time_ms INT DEFAULT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_device_id (device_id),
    INDEX idx_timestamp (timestamp),
    INDEX idx_success (success),
    FOREIGN KEY (device_id) REFERENCES iot_devices(id) ON DELETE CASCADE
);

-- Insert sample IoT devices
INSERT INTO iot_devices (id, name, type, farm_section, status, device_model) VALUES
('IRRIGATION_001', 'Main Irrigation System A1', 'irrigation', 'A1', 'online', 'AquaFlow Pro 2000'),
('IRRIGATION_002', 'Drip Irrigation B2', 'irrigation', 'B2', 'online', 'AquaFlow Micro 500'),
('HEATER_001', 'Greenhouse Heater A1', 'heating', 'A1', 'online', 'ThermoMax 3000'),
('HEATER_002', 'Greenhouse Heater B2', 'heating', 'B2', 'online', 'ThermoMax 3000'),
('FAN_001', 'Cooling Fan A1', 'cooling', 'A1', 'online', 'AirFlow Turbo'),
('FAN_002', 'Cooling Fan B2', 'cooling', 'B2', 'online', 'AirFlow Turbo'),
('CO2_001', 'CO₂ Injector A1', 'co2_injector', 'A1', 'online', 'CO2Boost 1000'),
('CO2_002', 'CO₂ Injector B2', 'co2_injector', 'B2', 'maintenance', 'CO2Boost 1000'),
('VENT_001', 'Ventilation System A1', 'ventilation', 'A1', 'online', 'VentMaster Pro'),
('VENT_002', 'Ventilation System B2', 'ventilation', 'B2', 'online', 'VentMaster Pro'),
('LIGHT_001', 'LED Grow Lights A1', 'lighting', 'A1', 'online', 'GrowLux 5000'),
('LIGHT_002', 'LED Grow Lights B2', 'lighting', 'B2', 'offline', 'GrowLux 5000');

-- Insert sample command logs
INSERT INTO device_commands_log (device_id, action, success, status, message, response_time_ms) VALUES
('IRRIGATION_001', 'on', TRUE, 'success', 'Irrigation system activated successfully', 850),
('FAN_001', 'on', TRUE, 'success', 'Cooling fan activated', 650),
('HEATER_001', 'off', TRUE, 'success', 'Heating system deactivated', 720),
('CO2_001', 'on', TRUE, 'success', 'CO₂ injection started', 900),
('IRRIGATION_002', 'set_level', TRUE, 'success', 'Irrigation level set to 75%', 780);
