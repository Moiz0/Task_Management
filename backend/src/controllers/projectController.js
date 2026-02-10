const Project = require('../models/projectModel');

exports.createProject = async (req, res) => {
  try {
    const { name } = req.body;

    const project = await Project.create({
      name,
      company: req.user.companyId,
      createdBy: req.user.userId
    });

    const populatedProject = await Project.findById(project._id)
      .populate('createdBy', 'name email');

    global.io.to(`company-${req.user.companyId}`).emit('project-created', populatedProject);

    res.status(201).json(populatedProject);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getCompanyProjects = async (req, res) => {
  try {
    const projects = await Project.find({ company: req.user.companyId })
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getProjectById = async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      company: req.user.companyId
    }).populate('createdBy', 'name email');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};