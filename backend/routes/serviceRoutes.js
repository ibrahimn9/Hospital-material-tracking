const express = require("express");
const router = express.Router();
const serviceController = require("../controllers/serviceController");
const { protect, restrictTo } = require("../middlewares/authMiddleware");
const { validatorsFor } = require("../validators/placeValidators");

const valid = validatorsFor("service");

// CRUD operations
router.use(protect);

router.post("/", restrictTo("admin"), valid.create, serviceController.createService);
router.get("/", serviceController.getAllServices);
router.get("/:id", valid.id, serviceController.getServiceById);
router.put("/:id", restrictTo("admin"), valid.update, serviceController.updateService);
router.delete("/:id", restrictTo("admin"), valid.id, serviceController.deleteService);

module.exports = router;
