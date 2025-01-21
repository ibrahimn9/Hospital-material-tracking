const express = require('express');
const router = express.Router();
const salleController = require('../controllers/salleController');
const { protect, restrictTo } = require("../middlewares/authMiddleware");
const { validatorsFor } = require("../validators/placeValidators");

const valid = validatorsFor("salle");

// CRUD operations
router.use(protect);

router.post('/', restrictTo("admin"), valid.create, salleController.createSalle);
router.get('/', salleController.getAllSalles);
router.get('/:id', valid.id, salleController.getSalleById);
router.put('/:id', restrictTo("admin"), valid.update, salleController.updateSalle);
router.delete('/:id', restrictTo("admin"), valid.id, salleController.deleteSalle);

module.exports = router;
