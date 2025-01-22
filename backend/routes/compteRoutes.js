const express = require('express');
const router = express.Router();
const compteController = require('../controllers/compteController');
const { protect, restrictTo } = require("../middlewares/authMiddleware");

// Accounts are managed by administrators only.
router.use(protect, restrictTo("admin"));

const {
  createCompteValidator,
  updateCompteValidator,
  compteIdValidator,
} = require("../validators/compteValidators");

// CRUD routes
router.post('/', createCompteValidator, compteController.createCompte); 
router.get('/', compteController.getAllComptes); 
router.get('/:id', compteIdValidator, compteController.getCompteById);
router.put('/:id', updateCompteValidator, compteController.updateCompte); 
router.delete('/:id', compteIdValidator, compteController.deleteCompte);

module.exports = router;
