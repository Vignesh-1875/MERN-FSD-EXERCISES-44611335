const jwt = require("jsonwebtoken");

const TOKEN_LIFETIME = "1d";
const COOKIE_LIFETIME_MS = 24 * 60 * 60 * 1000;

function assertJWTConfig() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret === "replace-with-a-long-random-secret") {
    throw new Error("Set a unique JWT_SECRET before starting the API");
  }
}

function generateToken(userId) {
  assertJWTConfig();
  return jwt.sign({ id: userId.toString() }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || TOKEN_LIFETIME,
  });
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: COOKIE_LIFETIME_MS,
  };
}

module.exports = { assertJWTConfig, generateToken, cookieOptions };
