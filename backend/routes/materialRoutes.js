const express = require('express');
const materialController = require('../controllers/materialController');
const { protect, restrictTo } = require("../middlewares/authMiddleware");
const {
  createMaterialValidator,
  updateMaterialValidator,
  materialIdValidator,
} = require("../validators/materialValidators");
const router = express.Router();

// CRUD Routes for Material
router.use(protect);

router.post('/materials', restrictTo("admin"), createMaterialValidator, materialController.createMaterial);
router.get('/materials', materialController.getAllMaterials);
router.get('/materials/:id', materialIdValidator, materialController.getMaterialById);
router.put('/materials/:id', restrictTo("admin"), updateMaterialValidator, materialController.updateMaterial);
router.delete('/materials/:id', restrictTo("admin"), materialIdValidator, materialController.deleteMaterial);

module.exports = router;
