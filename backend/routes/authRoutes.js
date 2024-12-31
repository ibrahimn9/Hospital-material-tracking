const express = require('express');
const authController = require('../controllers/authController');
const { protect, restrictTo } = require("../middlewares/authMiddleware");
const { loginLimiter } = require("../middlewares/rateLimit");

const router = express.Router();

router.post('/login', loginLimiter, authController.login);
router.post('/create-user', protect, restrictTo("admin"), authController.createUser);
router.get('/me', protect, authController.me);
router.post('/logout', authController.logout);

module.exports = router;
