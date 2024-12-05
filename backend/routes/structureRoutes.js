// routes/structureRoutes.js
const express = require("express");
const router = express.Router();
const structureController = require("../controllers/structureController");
const { protect, restrictTo } = require("../middlewares/authMiddleware");

router.use(protect);

router.post("/", restrictTo("admin"), structureController.createStructure);

router.get("/", structureController.getAllStructures);

router.get("/:id", structureController.getStructureById);

router.put("/:id", restrictTo("admin"), structureController.updateStructure);

router.delete("/:id", restrictTo("admin"), structureController.deleteStructure);

module.exports = router;
