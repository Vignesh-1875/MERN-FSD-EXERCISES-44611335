const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      validate: {
        validator: (value) => Boolean(value && value.trim()),
        message: "Name must not be empty",
      },
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [emailPattern, "Please provide a valid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false,
      validate: [
        {
          validator: (value) => value.length >= 8,
          message: "Password must be at least 8 characters",
        },
        {
          validator: (value) => /[A-Z]/.test(value),
          message: "Password must contain an uppercase letter",
        },
        {
          validator: (value) => /[a-z]/.test(value),
          message: "Password must contain a lowercase letter",
        },
        {
          validator: (value) => /[^A-Za-z0-9]/.test(value),
          message: "Password must contain a special character",
        },
      ],
    },
    age: {
      type: Number,
      required: [true, "Age is required"],
      min: [18, "Age must be 18 or above"],
    },
    role: {
      type: String,
      enum: {
        values: ["USER", "ADMIN"],
        message: "Role must be USER or ADMIN",
      },
      default: "USER",
    },
  },
  { timestamps: true },
);

userSchema.pre("save", async function hashPassword() {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.set("toJSON", {
  transform: (document, value) => {
    delete value.password;
    return value;
  },
});

module.exports = mongoose.model("User", userSchema);
