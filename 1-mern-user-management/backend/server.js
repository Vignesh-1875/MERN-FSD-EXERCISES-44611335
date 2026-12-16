
const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./db/db");

dotenv.config();

const app = express();

// Middleware
app.use(express.json());

// User Routes
const userRoutes = require("./routes/userRoutes");
app.use("/api/users", userRoutes);

// Default route
app.get("/", (req, res) => {
    res.send("User Management API is running");
});

// Start Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer().catch((error) => {
    console.error("Server startup failed:", error.message);
    process.exitCode = 1;
});
app.get('/api/users', (req, res) => {
  res.json({ message: 'Users API working' });
});
