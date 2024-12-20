const express = require('express');
const authController = require('../controllers/authController');
const { protect, restrictTo } = require("../middlewares/authMiddleware");

const router = express.Router();

router.post('/login', authController.login);
router.post('/complete-info', authController.completePersonneInfo);
router.post('/create-user', protect, restrictTo("admin"), authController.createUser);
router.post('/verifytoken', authController.tokenVerify);
router.get('/me', protect, authController.me);
router.post('/logout', authController.logout);

module.exports = router;
