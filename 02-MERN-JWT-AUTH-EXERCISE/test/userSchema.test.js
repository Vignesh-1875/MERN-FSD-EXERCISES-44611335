const assert = require("node:assert/strict");
const { test } = require("node:test");
const User = require("../model/userSchema");

test("user schema rejects weak passwords and ages under 18", async () => {
  const user = new User({
    name: "Test User",
    email: "test@example.com",
    password: "weak",
    age: 17
  });

  await assert.rejects(user.validate(), (error) => {
    assert.equal(error.name, "ValidationError");
    assert.match(error.errors.password.message, /at least 8 characters/);
    assert.match(error.errors.age.message, /18 or above/);
    return true;
  });
});
