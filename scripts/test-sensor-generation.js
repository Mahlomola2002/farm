// Test script to generate sensor data and verify it's being stored
async function testSensorGeneration() {
  try {
    console.log("[v0] Testing sensor data generation...")

    // Test random generation
    const randomResponse = await fetch("/api/sensors/generate-random", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ count: 10 }),
    })

    const randomResult = await randomResponse.json()
    console.log("[v0] Random generation result:", randomResult)

    // Test continuous generation
    const continuousResponse = await fetch("/api/sensors/continuous-generation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "generate-now" }),
    })

    const continuousResult = await continuousResponse.json()
    console.log("[v0] Continuous generation result:", continuousResult)

    // Test data retrieval
    const listResponse = await fetch("/api/sensors/list")
    const listResult = await listResponse.json()
    console.log("[v0] Sensor data count:", listResult.data?.length || 0)
  } catch (error) {
    console.error("[v0] Error testing sensor generation:", error)
  }
}

testSensorGeneration()
