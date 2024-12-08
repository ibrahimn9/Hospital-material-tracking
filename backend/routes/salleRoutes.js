const express = require('express');
const router = express.Router();
const salleController = require('../controllers/salleController');
const { protect, restrictTo } = require("../middlewares/authMiddleware");

// CRUD operations
router.use(protect);

router.post('/', restrictTo("admin"), salleController.createSalle);
router.get('/', salleController.getAllSalles);
router.get('/:id', salleController.getSalleById);
router.put('/:id', restrictTo("admin"), salleController.updateSalle);
router.delete('/:id', restrictTo("admin"), salleController.deleteSalle);

module.exports = router;
