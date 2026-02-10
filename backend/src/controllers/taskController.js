const Task = require('../models/taskModel');
const Project = require('../models/projectModel');

exports.createTask = async (req, res) => {
  try {
    const { title, description, assignees, projectId } = req.body;

    const project = await Project.findOne({
      _id: projectId,
      company: req.user.companyId
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const task = await Task.create({
      title,
      description,
      assignees,
      project: projectId
    });

    const populatedTask = await Task.findById(task._id)
      .populate('assignees', 'name email')
      .populate('activeUsers.user', 'name email');

    global.io.to(`company-${req.user.companyId}`).emit('task-created', populatedTask);

    res.status(201).json(populatedTask);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getProjectTasks = async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.projectId,
      company: req.user.companyId
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const tasks = await Task.find({ project: req.params.projectId })
      .populate('assignees', 'name email')
      .populate('activeUsers.user', 'name email')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const task = await Task.findById(req.params.id).populate('project');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const project = await Project.findOne({
      _id: task.project._id,
      company: req.user.companyId
    });

    if (!project) {
      return res.status(404).json({ message: 'Unauthorized' });
    }

    task.status = status;
    await task.save();

    const populatedTask = await Task.findById(task._id)
      .populate('assignees', 'name email')
      .populate('activeUsers.user', 'name email');

    global.io.to(`company-${req.user.companyId}`).emit('task-updated', populatedTask);

    res.json(populatedTask);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.startTimer = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('project');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const project = await Project.findOne({
      _id: task.project._id,
      company: req.user.companyId
    });

    if (!project) {
      return res.status(404).json({ message: 'Unauthorized' });
    }

    // Check if user is already actively working
    const alreadyActive = task.activeUsers.some(
      au => au.user.toString() === req.user.userId
    );

    if (alreadyActive) {
      // User already working, just return current state
      const populatedTask = await Task.findById(task._id)
        .populate('assignees', 'name email')
        .populate('activeUsers.user', 'name email');
      
      return res.json(populatedTask);
    }

    // Add user to active users with their start time
    task.activeUsers.push({
      user: req.user.userId,
      startedAt: new Date()
    });

    // Move task to in progress if it's in todo
    if (task.status === 'todo') {
      task.status = 'inprogress';
    }

    await task.save();

    const populatedTask = await Task.findById(task._id)
      .populate('assignees', 'name email')
      .populate('activeUsers.user', 'name email');

    global.io.to(`company-${req.user.companyId}`).emit('task-updated', populatedTask);

    res.json(populatedTask);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.stopTimer = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('project');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const project = await Project.findOne({
      _id: task.project._id,
      company: req.user.companyId
    });

    if (!project) {
      return res.status(404).json({ message: 'Unauthorized' });
    }

    const activeUserIndex = task.activeUsers.findIndex(
      au => au.user.toString() === req.user.userId
    );

    if (activeUserIndex !== -1) {
      const activeUser = task.activeUsers[activeUserIndex];
      const timeWorked = Date.now() - activeUser.startedAt.getTime();
      
      // Add this user's work time to the total
      task.totalTime += timeWorked;
      
      // Remove user from active users
      task.activeUsers.splice(activeUserIndex, 1);
      
      await task.save();
    }

    const populatedTask = await Task.findById(task._id)
      .populate('assignees', 'name email')
      .populate('activeUsers.user', 'name email');

    global.io.to(`company-${req.user.companyId}`).emit('task-updated', populatedTask);

    res.json(populatedTask);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const { title, description, assignees } = req.body;

    const task = await Task.findById(req.params.id).populate('project');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const project = await Project.findOne({
      _id: task.project._id,
      company: req.user.companyId
    });

    if (!project) {
      return res.status(404).json({ message: 'Unauthorized' });
    }

    if (title) task.title = title;
    if (description !== undefined) task.description = description;
    if (assignees) task.assignees = assignees;

    await task.save();

    const populatedTask = await Task.findById(task._id)
      .populate('assignees', 'name email')
      .populate('activeUsers.user', 'name email');

    global.io.to(`company-${req.user.companyId}`).emit('task-updated', populatedTask);

    res.json(populatedTask);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};