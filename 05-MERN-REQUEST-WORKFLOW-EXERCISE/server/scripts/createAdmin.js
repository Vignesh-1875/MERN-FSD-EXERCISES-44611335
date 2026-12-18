require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../model/userSchema");

async function createAdmin() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_AGE } = process.env;
  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD || !ADMIN_AGE) {
    throw new Error(
      "ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_AGE are required",
    );
  }

  await connectDB();
  const email = ADMIN_EMAIL.trim().toLowerCase();
  const existingAdmin = await User.findOne({ role: "ADMIN" });
  if (existingAdmin) {
    if (existingAdmin.email === email) {
      console.log("Admin account already exists");
      return;
    }
    throw new Error("An ADMIN account already exists; refusing to create another");
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new Error("ADMIN_EMAIL is already registered as a USER");
  }

  await User.create({
    name: ADMIN_NAME,
    email,
    password: ADMIN_PASSWORD,
    age: Number(ADMIN_AGE),
    role: "ADMIN",
  });
  console.log("Admin account created");
}

createAdmin()
  .catch((error) => {
    console.error(`Admin creation failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
