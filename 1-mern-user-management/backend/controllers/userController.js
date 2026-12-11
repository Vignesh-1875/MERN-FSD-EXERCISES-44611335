
const User = require("../models/userModel");
const bcrypt = require("bcryptjs");

const sendError = (res, error) => {
    const status = error.code === 11000
        ? 409
        : ["CastError", "ValidationError"].includes(error.name)
            ? 400
            : 500;

    res.status(status).json({
        message: error.message
    });
};

// 1. Register User
const registerUser = async (req, res) => {
    try {
        const { name, email, password, age, role } = req.body;

        // Check required fields
        if (!name || !email || !password || age === undefined || !role) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        // Check age
        if (Number(age) <= 18) {
            return res.status(400).json({
                message: "Age must be greater than 18"
            });
        }

        // Check existing email
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            age,
            role
        });

        res.status(201).json({
            message: "User registered successfully",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                age: newUser.age,
                role: newUser.role
            }
        });

    } catch (error) {
        sendError(res, error);
    }
};


// 2. Get All Users
const getUsers = async (req, res) => {
    try {
        const users = await User.find().select("-password");

        res.status(200).json({
            message: "Users fetched successfully",
            users
        });

    } catch (error) {
        sendError(res, error);
    }
};


// 3. Get Single User
const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json(user);

    } catch (error) {
        sendError(res, error);
    }
};


// 4. Update User
const updateUser = async (req, res) => {
    try {
        const { name, email, age, role } = req.body;

        if (age !== undefined && Number(age) <= 18) {
            return res.status(400).json({
                message: "Age must be greater than 18"
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            { name, email, age, role },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!updatedUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "User updated successfully",
            user: updatedUser
        });

    } catch (error) {
        sendError(res, error);
    }
};


// 5. Delete User
const deleteUser = async (req, res) => {
    try {
        const deletedUser = await User.findByIdAndDelete(
            req.params.id
        );

        if (!deletedUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "User deleted successfully"
        });

    } catch (error) {
        sendError(res, error);
    }
};


// Export Controller Functions
module.exports = {
    registerUser,
    getUsers,
    getUserById,
    updateUser,
    deleteUser
};
