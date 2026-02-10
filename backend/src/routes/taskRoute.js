const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const auth = require('../middleware/auth');

router.post('/', auth, taskController.createTask);
router.get('/project/:projectId', auth, taskController.getProjectTasks);
router.patch('/:id/status', auth, taskController.updateTaskStatus);
router.patch('/:id', auth, taskController.updateTask);
router.post('/:id/start', auth, taskController.startTimer);
router.post('/:id/stop', auth, taskController.stopTimer);

module.exports = router;