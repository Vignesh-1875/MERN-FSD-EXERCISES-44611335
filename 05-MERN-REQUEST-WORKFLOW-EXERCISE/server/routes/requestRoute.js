const express = require("express");
const requestController = require("../controller/requestController");
const { protect, requireRole } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);
router.post("/", requireRole("USER"), requestController.createDraft);
router.get("/my", requireRole("USER"), requestController.listMine);
router.get("/", requireRole("ADMIN"), requestController.listAll);
router.get("/:id", requestController.getOne);
router.patch("/:id/submit", requestController.submitDraft);
router.patch("/:id/cancel", requestController.cancelPending);
router.patch("/:id/status", requireRole("ADMIN"), requestController.decidePending);
router.patch("/:id", requestController.editDraft);
router.delete("/:id", requestController.discardDraft);

module.exports = router;
