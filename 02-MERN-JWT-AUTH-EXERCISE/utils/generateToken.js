const jwt = require("jsonwebtoken");

const parseExpiryToMs = (expiry) => {
  const match = /^(\d+)(s|m|h|d)$/.exec(expiry || "");
  if (!match) {
    throw new Error("JWT_EXPIRES_IN must use seconds, minutes, hours, or days (for example: 1d)");
  }

  const amount = Number(match[1]);
  const unitMilliseconds = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000
  };
  return amount * unitMilliseconds[match[2]];
};

const assertJWTConfig = () => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is required");
  }
  parseExpiryToMs(process.env.JWT_EXPIRES_IN || "1d");
};

const generateToken = (userId) => {
  assertJWTConfig();
  return jwt.sign(
    { id: String(userId) },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );
};

module.exports = { generateToken, assertJWTConfig, parseExpiryToMs };
