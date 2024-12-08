const express = require('express');
const materialController = require('../controllers/materialController');
const { protect, restrictTo } = require("../middlewares/authMiddleware");
const router = express.Router();

// CRUD Routes for Material
router.use(protect);

router.post('/materials', restrictTo("admin"), materialController.createMaterial);
router.get('/materials', materialController.getAllMaterials);
router.get('/materials/:id', materialController.getMaterialById);
router.put('/materials/:id', restrictTo("admin"), materialController.updateMaterial);
router.delete('/materials/:id', restrictTo("admin"), materialController.deleteMaterial);

module.exports = router;
