
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({

    // User Name
    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    // User Password
    password: {
        type: String,
        required: true,
        minlength: 6
    },

    // User Age
    age: {
        type: Number,
        required: true,
        min: [18.01, "Age must be greater than 18"]
    },

    // User Role
    role: {
        type: String,
        enum: ["admin", "user"],
        default: "user"
    }

}, {
    timestamps: true
});

// Create User Model
const User = mongoose.model("User", userSchema);

// Export Model
module.exports = User;
