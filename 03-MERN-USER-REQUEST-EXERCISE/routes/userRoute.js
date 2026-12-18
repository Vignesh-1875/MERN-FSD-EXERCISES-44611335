const express = require("express");
const {
  getAllUsers,
  getUserById,
  getUserRequests,
  deleteUser
} = require("../controller/userController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, authorizeRoles("ADMIN"), getAllUsers);
router.get("/:id/requests", protect, authorizeRoles("ADMIN"), getUserRequests);
router.get("/:id", protect, authorizeRoles("ADMIN"), getUserById);
router.delete("/:id", protect, authorizeRoles("ADMIN"), deleteUser);

module.exports = router;
