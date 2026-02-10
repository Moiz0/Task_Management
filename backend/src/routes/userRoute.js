const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');

router.get('/company', auth, userController.getCompanyUsers);

module.exports = router;