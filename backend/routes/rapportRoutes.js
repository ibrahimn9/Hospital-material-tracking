const express = require("express");
const rapportController = require("../controllers/rapportController");
const { protect } = require("../middlewares/authMiddleware");
const router = express.Router();

router.use(protect);

// Reports are written by closing a request: POST /demandes/:id/close.
router.get("/", rapportController.getAllRapports);

module.exports = router;
