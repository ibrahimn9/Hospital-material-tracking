const express = require("express");
const materialController = require("../controllers/materialController");
const { protect, restrictTo } = require("../middlewares/authMiddleware");
const {
  createMaterialValidator,
  updateMaterialValidator,
  materialIdValidator,
  materialQueryValidator,
} = require("../validators/materialValidators");
const router = express.Router();

// CRUD Routes for Material
router.use(protect);

router.post("/", restrictTo("admin"), createMaterialValidator, materialController.createMaterial);
router.get("/", materialQueryValidator, materialController.getAllMaterials);
// Before /:id, which would take "export" for an id.
router.get(
  "/export",
  restrictTo("admin", "technicien"),
  materialQueryValidator,
  materialController.exportMaterials,
);
router.get("/:id", materialIdValidator, materialController.getMaterialById);
router.get(
  "/:id/history",
  restrictTo("admin", "technicien"),
  materialIdValidator,
  materialController.getMaterialHistory,
);
router.put("/:id", restrictTo("admin"), updateMaterialValidator, materialController.updateMaterial);
router.delete("/:id", restrictTo("admin"), materialIdValidator, materialController.deleteMaterial);

module.exports = router;
