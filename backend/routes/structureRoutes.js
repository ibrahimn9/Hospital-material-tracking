// routes/structureRoutes.js
const express = require("express");
const router = express.Router();
const structureController = require("../controllers/structureController");
const { protect, restrictTo } = require("../middlewares/authMiddleware");
const { validatorsFor } = require("../validators/placeValidators");

const valid = validatorsFor("structure");

router.use(protect);

router.post("/", restrictTo("admin"), valid.create, structureController.createStructure);

router.get("/", structureController.getAllStructures);

router.get("/:id", valid.id, structureController.getStructureById);

router.put("/:id", restrictTo("admin"), valid.update, structureController.updateStructure);

router.delete("/:id", restrictTo("admin"), valid.id, structureController.deleteStructure);

module.exports = router;
