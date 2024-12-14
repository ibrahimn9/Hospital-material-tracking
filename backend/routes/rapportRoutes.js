const express = require("express");
const rapportController = require("../controllers/rapportController");
const { protect, restrictTo } = require("../middlewares/authMiddleware");
const router = express.Router();

router.use(protect);

router.post("/", restrictTo("admin", "technicien"), rapportController.createRapport);
router.get("/", rapportController.getAllRapports);

module.exports = router;
