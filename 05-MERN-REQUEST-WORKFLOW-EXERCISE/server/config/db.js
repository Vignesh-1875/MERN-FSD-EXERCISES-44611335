const mongoose = require("mongoose");

async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("MONGO_URI is required to start the API");
  }

  await mongoose.connect(uri, {
    dbName: "mern_fsd_request_workflow",
  });
  console.log("Connected to MongoDB Atlas");
}

module.exports = connectDB;
