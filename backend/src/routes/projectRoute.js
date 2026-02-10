const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const auth = require('../middleware/auth');

router.post('/', auth, projectController.createProject);
router.get('/', auth, projectController.getCompanyProjects);
router.get('/:id', auth, projectController.getProjectById);

module.exports = router;