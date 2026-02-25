-- Populate TiDB with initial sensor data
-- Run this after setting up the database schema

USE agrisentry;

-- Insert comprehensive sample sensor data with realistic values
INSERT INTO sensor_data (sensor_type, value, unit, location, farm_section, device_id, quality_score, timestamp) VALUES
-- Temperature sensors across different locations and times
('temperature', 22.5, '°C', 'North Field', 'A1', 'TEMP_001', 0.95, DATE_SUB(NOW(), INTERVAL 1 HOUR)),
('temperature', 28.3, '°C', 'South Field', 'B2', 'TEMP_002', 0.98, DATE_SUB(NOW(), INTERVAL 50 MINUTE)),
('temperature', 25.1, '°C', 'East Field', 'C1', 'TEMP_003', 0.92, DATE_SUB(NOW(), INTERVAL 40 MINUTE)),
('temperature', 31.2, '°C', 'West Field', 'D1', 'TEMP_004', 0.97, DATE_SUB(NOW(), INTERVAL 30 MINUTE)),
('temperature', 26.8, '°C', 'Greenhouse A', 'G1', 'TEMP_005', 0.99, DATE_SUB(NOW(), INTERVAL 20 MINUTE)),
('temperature', 29.4, '°C', 'Greenhouse B', 'G2', 'TEMP_006', 0.94, DATE_SUB(NOW(), INTERVAL 10 MINUTE)),

-- Soil moisture sensors
('soil_moisture', 65.2, '%', 'North Field', 'A1', 'SOIL_001', 0.96, DATE_SUB(NOW(), INTERVAL 1 HOUR)),
('soil_moisture', 42.8, '%', 'South Field', 'B2', 'SOIL_002', 0.93, DATE_SUB(NOW(), INTERVAL 50 MINUTE)),
('soil_moisture', 58.5, '%', 'East Field', 'C1', 'SOIL_003', 0.97, DATE_SUB(NOW(), INTERVAL 40 MINUTE)),
('soil_moisture', 38.9, '%', 'West Field', 'D1', 'SOIL_004', 0.91, DATE_SUB(NOW(), INTERVAL 30 MINUTE)),
('soil_moisture', 72.1, '%', 'Greenhouse A', 'G1', 'SOIL_005', 0.98, DATE_SUB(NOW(), INTERVAL 20 MINUTE)),
('soil_moisture', 68.7, '%', 'Greenhouse B', 'G2', 'SOIL_006', 0.95, DATE_SUB(NOW(), INTERVAL 10 MINUTE)),

-- Light sensors
('light', 1250.0, 'lux', 'North Field', 'A1', 'LIGHT_001', 0.97, DATE_SUB(NOW(), INTERVAL 1 HOUR)),
('light', 1580.5, 'lux', 'South Field', 'B2', 'LIGHT_002', 0.94, DATE_SUB(NOW(), INTERVAL 50 MINUTE)),
('light', 1420.8, 'lux', 'East Field', 'C1', 'LIGHT_003', 0.96, DATE_SUB(NOW(), INTERVAL 40 MINUTE)),
('light', 1680.2, 'lux', 'West Field', 'D1', 'LIGHT_004', 0.98, DATE_SUB(NOW(), INTERVAL 30 MINUTE)),
('light', 980.5, 'lux', 'Greenhouse A', 'G1', 'LIGHT_005', 0.92, DATE_SUB(NOW(), INTERVAL 20 MINUTE)),
('light', 1120.7, 'lux', 'Greenhouse B', 'G2', 'LIGHT_006', 0.95, DATE_SUB(NOW(), INTERVAL 10 MINUTE)),

-- Humidity sensors
('humidity', 68.5, '%', 'North Field', 'A1', 'HUM_001', 0.96, DATE_SUB(NOW(), INTERVAL 1 HOUR)),
('humidity', 72.3, '%', 'South Field', 'B2', 'HUM_002', 0.94, DATE_SUB(NOW(), INTERVAL 50 MINUTE)),
('humidity', 65.8, '%', 'East Field', 'C1', 'HUM_003', 0.97, DATE_SUB(NOW(), INTERVAL 40 MINUTE)),
('humidity', 58.9, '%', 'West Field', 'D1', 'HUM_004', 0.93, DATE_SUB(NOW(), INTERVAL 30 MINUTE)),
('humidity', 78.2, '%', 'Greenhouse A', 'G1', 'HUM_005', 0.98, DATE_SUB(NOW(), INTERVAL 20 MINUTE)),
('humidity', 75.6, '%', 'Greenhouse B', 'G2', 'HUM_006', 0.95, DATE_SUB(NOW(), INTERVAL 10 MINUTE)),

-- pH level sensors
('ph_level', 6.8, 'pH', 'North Field', 'A1', 'PH_001', 0.95, DATE_SUB(NOW(), INTERVAL 1 HOUR)),
('ph_level', 7.2, 'pH', 'South Field', 'B2', 'PH_002', 0.97, DATE_SUB(NOW(), INTERVAL 50 MINUTE)),
('ph_level', 6.9, 'pH', 'East Field', 'C1', 'PH_003', 0.94, DATE_SUB(NOW(), INTERVAL 40 MINUTE)),
('ph_level', 7.1, 'pH', 'West Field', 'D1', 'PH_004', 0.96, DATE_SUB(NOW(), INTERVAL 30 MINUTE)),
('ph_level', 6.7, 'pH', 'Greenhouse A', 'G1', 'PH_005', 0.98, DATE_SUB(NOW(), INTERVAL 20 MINUTE)),
('ph_level', 7.0, 'pH', 'Greenhouse B', 'G2', 'PH_006', 0.93, DATE_SUB(NOW(), INTERVAL 10 MINUTE));

-- Insert some sample reports
INSERT INTO reports (title, content, stakeholder_type, status) VALUES
('Weekly Farm Analysis', 'Comprehensive analysis of farm conditions for the past week. Temperature levels have been optimal across all sections with an average of 26.8°C. Soil moisture levels are adequate in most areas, with section B2 requiring attention due to lower moisture levels (42.8%). Light exposure has been excellent with peak readings of 1680 lux in the West Field. Humidity levels are within acceptable ranges. pH levels are stable across all monitored areas.', 'farm_owner', 'generated'),
('Irrigation System Report', 'Technical assessment of irrigation efficiency based on soil moisture data. Current irrigation schedule appears adequate for sections A1, C1, G1, and G2 with moisture levels above 65%. Sections B2 and D1 show lower moisture levels and may require increased irrigation frequency or duration. Recommend adjusting irrigation timers for these sections.', 'technician', 'generated'),
('Crop Health Summary', 'Environmental conditions analysis for crop health optimization. Current temperature and humidity levels are favorable for crop growth. Light exposure is sufficient across all areas. Soil pH levels are within optimal range for most crops. Areas of concern include lower soil moisture in sections B2 and D1 which may impact crop yield if not addressed promptly.', 'agronomist', 'generated');
