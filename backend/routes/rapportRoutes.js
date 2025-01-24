const express = require("express");
const rapportController = require("../controllers/rapportController");
const { protect, restrictTo } = require("../middlewares/authMiddleware");
const { createRapportValidator } = require("../validators/rapportValidators");
const router = express.Router();

router.use(protect);

router.post("/", restrictTo("admin", "technicien"), createRapportValidator, rapportController.createRapport);
router.get("/", rapportController.getAllRapports);

module.exports = router;
