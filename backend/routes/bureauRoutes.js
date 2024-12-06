const express = require('express');
const router = express.Router();
const bureauController = require('../controllers/bureauController');
const { protect, restrictTo } = require("../middlewares/authMiddleware");

// CRUD operations
router.use(protect);

router.post('/', restrictTo("admin"), bureauController.createBureau);
router.get('/', bureauController.getAllBureaux);
router.get('/:id', bureauController.getBureauById);
router.put('/:id', restrictTo("admin"), bureauController.updateBureau);
router.delete('/:id', restrictTo("admin"), bureauController.deleteBureau);

module.exports = router;
