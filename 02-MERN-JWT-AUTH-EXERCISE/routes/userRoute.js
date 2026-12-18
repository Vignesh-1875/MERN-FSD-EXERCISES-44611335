const express = require("express");
const {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser
} = require("../controller/userController");
const {
  protect,
  authorizeRoles,
  ownProfileOrAdmin,
  preventUserRoleChange
} = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, authorizeRoles("ADMIN"), getAllUsers);
router.get("/:id", protect, ownProfileOrAdmin, getUserById);
router.patch(
  "/:id",
  protect,
  ownProfileOrAdmin,
  preventUserRoleChange,
  updateUser
);
router.delete("/:id", protect, authorizeRoles("ADMIN"), deleteUser);

module.exports = router;
