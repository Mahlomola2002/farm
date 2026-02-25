export interface SensorReading {
  device_id: string
  sensor_type: string
  value: number
  timestamp?: string
  quality_score?: number
}

export interface ValidationResult {
  isValid: boolean
  errors: string[]
  warnings: string[]
}

export function validateSensorReading(reading: SensorReading): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  // Required field validation
  if (!reading.device_id) {
    errors.push("device_id is required")
  }

  if (!reading.sensor_type) {
    errors.push("sensor_type is required")
  }

  if (reading.value === undefined || reading.value === null) {
    errors.push("value is required")
  }

  // Value validation
  if (typeof reading.value !== "number" || isNaN(reading.value)) {
    errors.push("value must be a valid number")
  }

  // Quality score validation
  if (reading.quality_score !== undefined) {
    if (typeof reading.quality_score !== "number" || reading.quality_score < 0 || reading.quality_score > 1) {
      errors.push("quality_score must be a number between 0 and 1")
    }

    if (reading.quality_score < 0.5) {
      warnings.push("Low quality score detected")
    }
  }

  // Timestamp validation
  if (reading.timestamp) {
    const timestamp = new Date(reading.timestamp)
    if (isNaN(timestamp.getTime())) {
      errors.push("Invalid timestamp format")
    }

    const now = new Date()
    const timeDiff = Math.abs(now.getTime() - timestamp.getTime())
    const hourInMs = 60 * 60 * 1000

    if (timeDiff > 24 * hourInMs) {
      warnings.push("Timestamp is more than 24 hours old")
    }
  }

  // Sensor type specific validation
  switch (reading.sensor_type.toLowerCase()) {
    case "temperature":
      if (reading.value < -50 || reading.value > 80) {
        warnings.push("Temperature value seems extreme")
      }
      break

    case "soil moisture":
      if (reading.value < 0 || reading.value > 100) {
        errors.push("Soil moisture must be between 0-100%")
      }
      break

    case "light intensity":
      if (reading.value < 0) {
        errors.push("Light intensity cannot be negative")
      }
      if (reading.value > 200000) {
        warnings.push("Light intensity value seems very high")
      }
      break

    case "humidity":
      if (reading.value < 0 || reading.value > 100) {
        errors.push("Humidity must be between 0-100%")
      }
      break

    case "ph level":
      if (reading.value < 0 || reading.value > 14) {
        errors.push("pH level must be between 0-14")
      }
      break
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  }
}

export function sanitizeSensorReading(reading: SensorReading): SensorReading {
  return {
    device_id: reading.device_id?.trim(),
    sensor_type: reading.sensor_type?.trim(),
    value: Number(reading.value),
    timestamp: reading.timestamp || new Date().toISOString(),
    quality_score: reading.quality_score ? Math.min(Math.max(reading.quality_score, 0), 1) : 1.0,
  }
}

export function detectAnomalies(readings: number[], threshold = 2): boolean[] {
  if (readings.length < 3) return readings.map(() => false)

  const mean = readings.reduce((sum, val) => sum + val, 0) / readings.length
  const variance = readings.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / readings.length
  const stdDev = Math.sqrt(variance)

  return readings.map((value) => Math.abs(value - mean) > threshold * stdDev)
}
