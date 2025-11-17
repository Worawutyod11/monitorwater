-- =====================================================
-- Monitor Water System - Database Schema
-- =====================================================
-- สร้างฐานข้อมูลสำหรับระบบตรวจสอบน้ำ
-- รองรับข้อมูลจาก MQTT topics และ API endpoints
-- =====================================================

-- สร้างฐานข้อมูล
CREATE DATABASE IF NOT EXISTS monitor_water;
USE monitor_water;

-- =====================================================
-- Table 1: water_level (ระดับน้ำ)
-- =====================================================
-- เก็บข้อมูลระดับน้ำที่ส่งมาจาก monitor/water
-- ความถี่: ต่อเนื่อง (real-time)
CREATE TABLE water_level (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    level DECIMAL(5,2) NOT NULL COMMENT 'ระดับน้ำ (%)',
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'เวลาที่บันทึก',
    INDEX idx_recorded_at (recorded_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='บันทึกระดับน้ำ';

-- =====================================================
-- Table 2: temperature (อุณหภูมิ)
-- =====================================================
-- เก็บข้อมูลอุณหภูมิจาก monitor/temp
-- ความถี่: ตามการส่งข้อมูลจาก sensor
CREATE TABLE temperature (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    temperature DECIMAL(5,2) NULL COMMENT 'อุณหภูมิ (°C)',
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'เวลาที่บันทึก',
    INDEX idx_recorded_at (recorded_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='บันทึกอุณหภูมิ';

-- =====================================================
-- Table 3: device_status (สถานะอุปกรณ์)
-- =====================================================
-- เก็บสถานะของอุปกรณ์ทั้งหมด (gateway, node, sonoff)
-- ความถี่: เมื่อมีการเปลี่ยนแปลงสถานะ
CREATE TABLE device_status (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    device_name VARCHAR(50) NOT NULL COMMENT 'ชื่ออุปกรณ์ (gateway/node/sonoff)',
    status TINYINT NOT NULL COMMENT 'สถานะ (0=offline, 1=online)',
    status_text VARCHAR(20) NOT NULL COMMENT 'สถานะแบบข้อความ (online/offline)',
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'เวลาที่บันทึก',
    INDEX idx_device_name (device_name),
    INDEX idx_recorded_at (recorded_at),
    INDEX idx_device_status (device_name, recorded_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='บันทึกสถานะอุปกรณ์';

-- =====================================================
-- Table 4: power_status (สถานะปั๊ม/เครื่องจักร)
-- =====================================================
-- เก็บสถานะการเปิด/ปิดปั๊มน้ำ จาก monitor/power
-- ความถี่: เมื่อมีการสั่งเปิด/ปิด
CREATE TABLE power_status (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    status VARCHAR(10) NOT NULL COMMENT 'สถานะ (ON/OFF)',
    source VARCHAR(20) DEFAULT 'mqtt' COMMENT 'แหล่งที่มา (mqtt/api/manual)',
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'เวลาที่บันทึก',
    INDEX idx_recorded_at (recorded_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='บันทึกสถานะการเปิด/ปิดปั๊ม';

-- =====================================================
-- Table 5: api_logs (บันทึกการเรียก API)
-- =====================================================
-- เก็บ log การเรียกใช้ API endpoints
CREATE TABLE api_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    endpoint VARCHAR(100) NOT NULL COMMENT 'API endpoint ที่เรียก',
    method VARCHAR(10) NOT NULL COMMENT 'HTTP Method (GET/POST)',
    request_body TEXT NULL COMMENT 'ข้อมูลที่ส่งมา (JSON)',
    response_code INT NOT NULL COMMENT 'HTTP Response Code',
    ip_address VARCHAR(50) NULL COMMENT 'IP Address ของผู้เรียก',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'เวลาที่เรียก',
    INDEX idx_endpoint (endpoint),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='บันทึกการเรียก API';

-- =====================================================
-- Table 6: system_alerts (แจ้งเตือนระบบ)
-- =====================================================
-- เก็บการแจ้งเตือนเมื่ออุปกรณ์ offline หรือมีปัญหา
CREATE TABLE system_alerts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    alert_type VARCHAR(50) NOT NULL COMMENT 'ประเภทการแจ้งเตือน (device_offline/water_level_critical)',
    device_name VARCHAR(50) NULL COMMENT 'ชื่ออุปกรณ์ที่เกิดปัญหา',
    message TEXT NOT NULL COMMENT 'ข้อความแจ้งเตือน',
    severity ENUM('info', 'warning', 'critical') DEFAULT 'info' COMMENT 'ระดับความสำคัญ',
    is_resolved BOOLEAN DEFAULT FALSE COMMENT 'สถานะการแก้ไข',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'เวลาที่เกิด',
    resolved_at TIMESTAMP NULL COMMENT 'เวลาที่แก้ไข',
    INDEX idx_alert_type (alert_type),
    INDEX idx_is_resolved (is_resolved),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='บันทึกการแจ้งเตือนระบบ';

-- =====================================================
-- Table 7: daily_summary (สรุปรายวัน)
-- =====================================================
-- เก็บสรุปข้อมูลรายวัน สำหรับการวิเคราะห์
CREATE TABLE daily_summary (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    summary_date DATE NOT NULL UNIQUE COMMENT 'วันที่สรุป',
    avg_water_level DECIMAL(5,2) NULL COMMENT 'ระดับน้ำเฉลี่ย',
    min_water_level DECIMAL(5,2) NULL COMMENT 'ระดับน้ำต่ำสุด',
    max_water_level DECIMAL(5,2) NULL COMMENT 'ระดับน้ำสูงสุด',
    avg_temperature DECIMAL(5,2) NULL COMMENT 'อุณหภูมิเฉลี่ย',
    min_temperature DECIMAL(5,2) NULL COMMENT 'อุณหภูมิต่ำสุด',
    max_temperature DECIMAL(5,2) NULL COMMENT 'อุณหภูมิสูงสุด',
    total_power_on_time INT NULL COMMENT 'เวลาเปิดปั๊มทั้งหมด (นาที)',
    gateway_uptime_percent DECIMAL(5,2) NULL COMMENT '% เวลาที่ gateway online',
    node_uptime_percent DECIMAL(5,2) NULL COMMENT '% เวลาที่ node online',
    sonoff_uptime_percent DECIMAL(5,2) NULL COMMENT '% เวลาที่ sonoff online',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'เวลาที่สร้างสรุป',
    INDEX idx_summary_date (summary_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='สรุปข้อมูลรายวัน';

-- =====================================================
-- Views สำหรับ Query ข้อมูล
-- =====================================================

-- View: ข้อมูลล่าสุดทั้งหมด
CREATE OR REPLACE VIEW v_latest_status AS
SELECT 
    (SELECT level FROM water_level ORDER BY recorded_at DESC LIMIT 1) as current_water_level,
    (SELECT temperature FROM temperature ORDER BY recorded_at DESC LIMIT 1) as current_temperature,
    (SELECT status_text FROM device_status WHERE device_name = 'gateway' ORDER BY recorded_at DESC LIMIT 1) as gateway_status,
    (SELECT status_text FROM device_status WHERE device_name = 'node' ORDER BY recorded_at DESC LIMIT 1) as node_status,
    (SELECT status_text FROM device_status WHERE device_name = 'sonoff' ORDER BY recorded_at DESC LIMIT 1) as sonoff_status,
    (SELECT status FROM power_status ORDER BY recorded_at DESC LIMIT 1) as power_status,
    NOW() as query_time;

-- View: สรุปข้อมูล 24 ชั่วโมงล่าสุด
CREATE OR REPLACE VIEW v_last_24h_summary AS
SELECT 
    AVG(level) as avg_water_level,
    MIN(level) as min_water_level,
    MAX(level) as max_water_level,
    COUNT(*) as total_water_readings,
    (SELECT AVG(temperature) FROM temperature WHERE recorded_at >= NOW() - INTERVAL 24 HOUR) as avg_temperature,
    (SELECT COUNT(*) FROM power_status WHERE status = 'ON' AND recorded_at >= NOW() - INTERVAL 24 HOUR) as power_on_count
FROM water_level
WHERE recorded_at >= NOW() - INTERVAL 24 HOUR;

-- View: อุปกรณ์ที่ offline
CREATE OR REPLACE VIEW v_offline_devices AS
SELECT 
    device_name,
    status_text,
    recorded_at as last_seen,
    TIMESTAMPDIFF(MINUTE, recorded_at, NOW()) as offline_minutes
FROM device_status
WHERE id IN (
    SELECT MAX(id) 
    FROM device_status 
    GROUP BY device_name
)
AND status_text = 'offline';

-- =====================================================
-- Stored Procedures
-- =====================================================

-- Procedure: บันทึกระดับน้ำ
DELIMITER //
CREATE PROCEDURE sp_insert_water_level(
    IN p_level DECIMAL(5,2)
)
BEGIN
    INSERT INTO water_level (level) VALUES (p_level);
END //
DELIMITER ;

-- Procedure: บันทึกอุณหภูมิ
DELIMITER //
CREATE PROCEDURE sp_insert_temperature(
    IN p_temperature DECIMAL(5,2)
)
BEGIN
    INSERT INTO temperature (temperature) VALUES (p_temperature);
END //
DELIMITER ;

-- Procedure: บันทึกสถานะอุปกรณ์
DELIMITER //
CREATE PROCEDURE sp_insert_device_status(
    IN p_device_name VARCHAR(50),
    IN p_status TINYINT
)
BEGIN
    DECLARE v_status_text VARCHAR(20);
    
    IF p_status = 1 THEN
        SET v_status_text = 'online';
    ELSE
        SET v_status_text = 'offline';
    END IF;
    
    INSERT INTO device_status (device_name, status, status_text) 
    VALUES (p_device_name, p_status, v_status_text);
    
    -- สร้าง alert ถ้าเป็น offline
    IF p_status = 0 THEN
        INSERT INTO system_alerts (alert_type, device_name, message, severity)
        VALUES ('device_offline', p_device_name, CONCAT(p_device_name, ' is offline'), 'warning');
    END IF;
END //
DELIMITER ;

-- Procedure: บันทึกสถานะปั๊ม
DELIMITER //
CREATE PROCEDURE sp_insert_power_status(
    IN p_status VARCHAR(10),
    IN p_source VARCHAR(20)
)
BEGIN
    INSERT INTO power_status (status, source) VALUES (p_status, p_source);
END //
DELIMITER ;

-- Procedure: สร้างสรุปรายวัน
DELIMITER //
CREATE PROCEDURE sp_generate_daily_summary(
    IN p_date DATE
)
BEGIN
    INSERT INTO daily_summary (
        summary_date,
        avg_water_level,
        min_water_level,
        max_water_level,
        avg_temperature,
        min_temperature,
        max_temperature,
        total_power_on_time,
        gateway_uptime_percent,
        node_uptime_percent,
        sonoff_uptime_percent
    )
    SELECT 
        p_date,
        AVG(level),
        MIN(level),
        MAX(level),
        (SELECT AVG(temperature) FROM temperature WHERE DATE(recorded_at) = p_date),
        (SELECT MIN(temperature) FROM temperature WHERE DATE(recorded_at) = p_date),
        (SELECT MAX(temperature) FROM temperature WHERE DATE(recorded_at) = p_date),
        (SELECT TIMESTAMPDIFF(MINUTE, MIN(recorded_at), MAX(recorded_at)) 
         FROM power_status 
         WHERE status = 'ON' AND DATE(recorded_at) = p_date),
        (SELECT (SUM(CASE WHEN status_text = 'online' THEN 1 ELSE 0 END) / COUNT(*)) * 100 
         FROM device_status 
         WHERE device_name = 'gateway' AND DATE(recorded_at) = p_date),
        (SELECT (SUM(CASE WHEN status_text = 'online' THEN 1 ELSE 0 END) / COUNT(*)) * 100 
         FROM device_status 
         WHERE device_name = 'node' AND DATE(recorded_at) = p_date),
        (SELECT (SUM(CASE WHEN status_text = 'online' THEN 1 ELSE 0 END) / COUNT(*)) * 100 
         FROM device_status 
         WHERE device_name = 'sonoff' AND DATE(recorded_at) = p_date)
    FROM water_level
    WHERE DATE(recorded_at) = p_date
    ON DUPLICATE KEY UPDATE
        avg_water_level = VALUES(avg_water_level),
        min_water_level = VALUES(min_water_level),
        max_water_level = VALUES(max_water_level),
        avg_temperature = VALUES(avg_temperature),
        min_temperature = VALUES(min_temperature),
        max_temperature = VALUES(max_temperature),
        total_power_on_time = VALUES(total_power_on_time),
        gateway_uptime_percent = VALUES(gateway_uptime_percent),
        node_uptime_percent = VALUES(node_uptime_percent),
        sonoff_uptime_percent = VALUES(sonoff_uptime_percent);
END //
DELIMITER ;

-- =====================================================
-- Event สำหรับทำงานอัตโนมัติ
-- =====================================================

-- เปิดใช้งาน Event Scheduler
SET GLOBAL event_scheduler = ON;

-- Event: สร้างสรุปรายวันอัตโนมัติ (ทำงานทุกเที่ยงคืน)
DELIMITER //
CREATE EVENT IF NOT EXISTS ev_daily_summary
ON SCHEDULE EVERY 1 DAY
STARTS CONCAT(CURDATE() + INTERVAL 1 DAY, ' 00:01:00')
DO
BEGIN
    CALL sp_generate_daily_summary(CURDATE() - INTERVAL 1 DAY);
END //
DELIMITER ;

-- Event: ลบข้อมูลเก่าเกิน 90 วัน (ทำงานทุกสัปดาห์)
DELIMITER //
CREATE EVENT IF NOT EXISTS ev_cleanup_old_data
ON SCHEDULE EVERY 1 WEEK
STARTS CONCAT(CURDATE() + INTERVAL 1 DAY, ' 02:00:00')
DO
BEGIN
    DELETE FROM water_level WHERE recorded_at < NOW() - INTERVAL 90 DAY;
    DELETE FROM temperature WHERE recorded_at < NOW() - INTERVAL 90 DAY;
    DELETE FROM device_status WHERE recorded_at < NOW() - INTERVAL 90 DAY;
    DELETE FROM power_status WHERE recorded_at < NOW() - INTERVAL 90 DAY;
    DELETE FROM api_logs WHERE created_at < NOW() - INTERVAL 90 DAY;
    DELETE FROM system_alerts WHERE created_at < NOW() - INTERVAL 90 DAY AND is_resolved = TRUE;
END //
DELIMITER ;

-- =====================================================
-- Sample Queries for Testing
-- =====================================================

-- Query 1: ดูสถานะล่าสุดทั้งหมด
-- SELECT * FROM v_latest_status;

-- Query 2: ดูระดับน้ำ 1 ชั่วโมงล่าสุด
-- SELECT level, recorded_at FROM water_level 
-- WHERE recorded_at >= NOW() - INTERVAL 1 HOUR 
-- ORDER BY recorded_at DESC;

-- Query 3: ดูอุปกรณ์ที่ offline
-- SELECT * FROM v_offline_devices;

-- Query 4: ดูสรุปข้อมูล 24 ชั่วโมง
-- SELECT * FROM v_last_24h_summary;

-- Query 5: ดูประวัติการเปิด/ปิดปั๊ม
-- SELECT status, recorded_at FROM power_status 
-- WHERE recorded_at >= NOW() - INTERVAL 24 HOUR 
-- ORDER BY recorded_at DESC;

-- Query 6: นับจำนวนการ offline แต่ละอุปกรณ์
-- SELECT device_name, COUNT(*) as offline_count
-- FROM device_status
-- WHERE status_text = 'offline'
-- GROUP BY device_name;

-- Query 7: หาเวลาเฉลี่ยที่อุปกรณ์ offline
-- SELECT device_name, 
--        AVG(TIMESTAMPDIFF(MINUTE, recorded_at, 
--            (SELECT MIN(recorded_at) FROM device_status ds2 
--             WHERE ds2.device_name = ds1.device_name 
--             AND ds2.status_text = 'online' 
--             AND ds2.recorded_at > ds1.recorded_at))) as avg_offline_minutes
-- FROM device_status ds1
-- WHERE status_text = 'offline'
-- GROUP BY device_name;

-- =====================================================
-- Initial Data / Test Data
-- =====================================================

-- เพิ่มข้อมูลทดสอบ (ถ้าต้องการ)
-- INSERT INTO water_level (level) VALUES (45.5), (46.2), (47.1);
-- INSERT INTO temperature (temperature) VALUES (28.5), (29.0), (28.8);
-- INSERT INTO device_status (device_name, status, status_text) VALUES 
--     ('gateway', 1, 'online'),
--     ('node', 1, 'online'),
--     ('sonoff', 1, 'online');
-- INSERT INTO power_status (status, source) VALUES ('OFF', 'mqtt');

-- =====================================================
-- Grants (สิทธิ์การเข้าถึง)
-- =====================================================

-- สร้าง user สำหรับ application
-- CREATE USER IF NOT EXISTS 'monitor_app'@'localhost' IDENTIFIED BY 'your_secure_password';
-- GRANT SELECT, INSERT, UPDATE ON monitor_water.* TO 'monitor_app'@'localhost';
-- FLUSH PRIVILEGES;

-- =====================================================
-- Indexes สำหรับ Performance
-- =====================================================

-- เพิ่ม index สำหรับ query ที่ใช้บ่อย
ALTER TABLE water_level ADD INDEX idx_level_time (level, recorded_at);
ALTER TABLE temperature ADD INDEX idx_temp_time (temperature, recorded_at);
ALTER TABLE device_status ADD INDEX idx_composite (device_name, status_text, recorded_at);
ALTER TABLE power_status ADD INDEX idx_status_time (status, recorded_at);

-- =====================================================
-- Database Configuration
-- =====================================================

-- ตั้งค่า timezone
SET time_zone = '+07:00';  -- เวลาประเทศไทย

-- แสดงสถิติฐานข้อมูล
-- SELECT 
--     table_name,
--     table_rows,
--     ROUND(((data_length + index_length) / 1024 / 1024), 2) AS "Size (MB)"
-- FROM information_schema.tables
-- WHERE table_schema = 'monitor_water'
-- ORDER BY (data_length + index_length) DESC;
