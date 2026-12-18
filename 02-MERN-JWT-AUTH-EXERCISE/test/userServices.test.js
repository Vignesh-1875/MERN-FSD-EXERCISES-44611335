const assert = require("node:assert/strict");
const { test } = require("node:test");
const { updateUser } = require("../service/userServices");

test("user updates reject empty and non-object request bodies", async () => {
  const userId = "665f1c2e8a1b2c3d4e5f6a7b";

  for (const body of [{}, null, [], "age=20"]) {
    await assert.rejects(updateUser(userId, body), (error) => {
      assert.equal(error.status, 400);
      assert.equal(error.message, "No fields provided to update");
      return true;
    });
  }
});
