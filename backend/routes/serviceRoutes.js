const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/serviceController');
const { protect, restrictTo } = require("../middlewares/authMiddleware");

// CRUD operations
router.use(protect);

router.post('/', restrictTo("admin"), serviceController.createService);
router.get('/', serviceController.getAllServices);
router.get('/:id', serviceController.getServiceById);
router.put('/:id', restrictTo("admin"), serviceController.updateService);
router.delete('/:id', restrictTo("admin"), serviceController.deleteService);

module.exports = router;
