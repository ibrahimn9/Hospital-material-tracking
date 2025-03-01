const express = require("express");
const router = express.Router();
const bureauController = require("../controllers/bureauController");
const { protect, restrictTo } = require("../middlewares/authMiddleware");
const { validatorsFor } = require("../validators/placeValidators");

const valid = validatorsFor("bureau");

// CRUD operations
router.use(protect);

router.post("/", restrictTo("admin"), valid.create, bureauController.createBureau);
router.get("/", bureauController.getAllBureaux);
router.get("/:id", valid.id, bureauController.getBureauById);
router.put("/:id", restrictTo("admin"), valid.update, bureauController.updateBureau);
router.delete("/:id", restrictTo("admin"), valid.id, bureauController.deleteBureau);

module.exports = router;
