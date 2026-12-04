const projectService = require('../service/projectService');

exports.createProject = async (req, res) => {
  try {
    const result = await projectService.createProject(req.user.id, req.body || {});
    if (result.error) {
      return res.status(result.status).json({ error: result.error });
    }
    return res.status(201).json({ message: 'Project created successfully', project: result.project });
  } catch (error) {
    console.error('Create project error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getAllProjects = async (req, res) => {
  try {
    const projects = await projectService.getAllProjects(req.query);
    return res.status(200).json({ total: projects.length, projects });
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getProjectById = async (req, res) => {
  try {
    const result = await projectService.getProjectById(req.params.id);
    if (result.error) {
      return res.status(result.status).json({ error: result.error });
    }
    return res.status(200).json({ project: result.project });
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
};

exports.updateProject = async (req, res) => {
  try {
    const result = await projectService.updateProject(req.user.id, req.params.id, req.body || {});
    if (result.error) {
      return res.status(result.status).json({ error: result.error });
    }
    return res.status(200).json({ message: 'Project updated successfully', project: result.project });
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
};