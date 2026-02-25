-- Complete AI Agent Schema for TiDB
-- This creates all necessary tables for the AI agent system

USE agrisentry;

-- AI Recommendations table
CREATE TABLE IF NOT EXISTS ai_recommendations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    recommendation_id VARCHAR(100) UNIQUE NOT NULL,
    type ENUM('irrigation', 'temperature', 'lighting', 'ventilation', 'fertilization') NOT NULL,
    priority ENUM('low', 'medium', 'high', 'critical') NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    action TEXT NOT NULL,
    farm_section VARCHAR(50) NOT NULL,
    confidence DECIMAL(3,2) NOT NULL,
    reasoning JSON NOT NULL,
    estimated_impact TEXT NOT NULL,
    requires_approval BOOLEAN NOT NULL DEFAULT TRUE,
    auto_execute_after_minutes INT DEFAULT NULL,
    parameters JSON DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_recommendation_id (recommendation_id),
    INDEX idx_priority (priority),
    INDEX idx_farm_section (farm_section),
    INDEX idx_created_at (created_at)
);

-- Pending Actions table
CREATE TABLE IF NOT EXISTS pending_actions (
    id VARCHAR(100) PRIMARY KEY,
    recommendation_id VARCHAR(100) NOT NULL,
    status ENUM('pending_approval', 'approved', 'rejected', 'executing', 'completed', 'failed', 'expired') NOT NULL,
    user_response ENUM('approve', 'reject', 'modify') DEFAULT NULL,
    user_id VARCHAR(100) DEFAULT NULL,
    scheduled_execution TIMESTAMP DEFAULT NULL,
    executed_at TIMESTAMP DEFAULT NULL,
    execution_result JSON DEFAULT NULL,
    failure_reason TEXT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP DEFAULT NULL,
    INDEX idx_status (status),
    INDEX idx_recommendation_id (recommendation_id),
    INDEX idx_created_at (created_at),
    INDEX idx_expires_at (expires_at)
);

-- AI Analysis Log table
CREATE TABLE IF NOT EXISTS ai_analysis_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    health_score INT NOT NULL,
    summary TEXT NOT NULL,
    critical_alerts_count INT NOT NULL DEFAULT 0,
    recommendations_count INT NOT NULL DEFAULT 0,
    next_analysis_minutes INT NOT NULL DEFAULT 60,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_created_at (created_at),
    INDEX idx_health_score (health_score)
);

-- Action Execution Log table
CREATE TABLE IF NOT EXISTS action_execution_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    action_id VARCHAR(100) NOT NULL,
    status VARCHAR(50) NOT NULL,
    message TEXT DEFAULT NULL,
    executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_action_id (action_id),
    INDEX idx_executed_at (executed_at)
);

-- Agent Processing Log table
CREATE TABLE IF NOT EXISTS agent_processing_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    recommendation_id VARCHAR(100) DEFAULT NULL,
    action_id VARCHAR(100) DEFAULT NULL,
    status VARCHAR(50) NOT NULL,
    message TEXT DEFAULT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_recommendation_id (recommendation_id),
    INDEX idx_action_id (action_id),
    INDEX idx_timestamp (timestamp)
);

-- Agent Configuration table
CREATE TABLE IF NOT EXISTS agent_config (
    id INT PRIMARY KEY DEFAULT 1,
    config_data JSON NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert default agent configuration
INSERT INTO agent_config (config_data) VALUES (
    JSON_OBJECT(
        'analysis_interval_minutes', 15,
        'critical_response_timeout_minutes', 2,
        'high_priority_timeout_minutes', 30,
        'enable_auto_execution', true,
        'notification_channels', JSON_ARRAY('telegram', 'email'),
        'farm_owner_contacts', JSON_OBJECT(
            'email', 'farm.owner@example.com',
            'telegram_chat_id', '123456789'
        )
    )
) ON DUPLICATE KEY UPDATE config_data = VALUES(config_data);
