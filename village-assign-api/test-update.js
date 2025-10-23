// Test the update endpoint
require("dotenv").config();

async function testUpdate() {
  const taskId = 1;
  const updateData = {
    status: "In Progress",
    description: "Test update from script - now with correct enum value"
  };

  console.log(`Testing PATCH /api/tasks/${taskId}`);
  console.log("Data:", JSON.stringify(updateData, null, 2));

  try {
    const response = await fetch(`http://localhost:3360/api/tasks/${taskId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updateData)
    });

    console.log("\nResponse status:", response.status);
    
    const data = await response.json();
    console.log("Response data:", JSON.stringify(data, null, 2));

    if (!response.ok) {
      console.error("❌ Request failed!");
    } else {
      console.log("✅ Update successful!");
    }
  } catch (err) {
    console.error("❌ Error:", err.message);
  }
}

testUpdate();

