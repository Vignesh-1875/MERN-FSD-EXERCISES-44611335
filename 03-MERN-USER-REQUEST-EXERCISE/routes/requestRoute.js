const express = require("express");
const {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  updateRequest,
  cancelRequest,
  decideRequest
} = require("../controller/requestController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, authorizeRoles("USER"), createRequest);
router.get("/my", protect, authorizeRoles("USER"), getMyRequests);
router.get("/", protect, authorizeRoles("ADMIN"), getAllRequests);
router.patch("/:id/cancel", protect, cancelRequest);
router.patch("/:id/status", protect, authorizeRoles("ADMIN"), decideRequest);
router.patch("/:id", protect, updateRequest);
router.get("/:id", protect, getRequestById);

module.exports = router;
