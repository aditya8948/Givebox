const { Project, Charity } = require('../models');

// 1. Charity creates a project
const createProject = async (userId, { title, description, target_amount }) => {
  if (!title || !description || !target_amount || Number(target_amount) <= 0) {
    return { error: 'Title, description, and positive target_amount are required', status: 400 };
  }

  const charity = await Charity.findOne({ where: { user_id: userId } });
  if (!charity) {
    return { error: 'Charity profile not found', status: 404 };
  }
  if (charity.verification_status !== 'approved') {
    return { error: 'Only approved charities can create projects', status: 403 };
  }

  const project = await Project.create({
    charity_id: charity.id,
    title,
    description,
    target_amount: Number(target_amount),
    raised_amount: 0,
    status: 'active',
  });

  return { project };
};

// 2. Public: Get all active projects (optional filter by charity_id)
const getAllProjects = async ({ charity_id }) => {
  const where = { status: 'active' };
  if (charity_id) {
    where.charity_id = charity_id;
  }

  return await Project.findAll({
    where,
    include: [
      {
        model: Charity,
        as: 'charity',
        where: { verification_status: 'approved' },
        attributes: ['id', 'name', 'category', 'city'],
      },
    ],
    order: [['createdAt', 'DESC']],
  });
};

// 3. Public: Get single project by ID
const getProjectById = async (id) => {
  const project = await Project.findByPk(id, {
    include: [
      {
        model: Charity,
        as: 'charity',
        where: { verification_status: 'approved' },
        attributes: ['id', 'name', 'category', 'city', 'state'],
      },
    ],
  });

  if (!project) {
    return { error: 'Project not found', status: 404 };
  }
  return { project };
};

// 4. Charity updates its own project
const updateProject = async (userId, projectId, { title, description, target_amount, status }) => {
  const charity = await Charity.findOne({ where: { user_id: userId } });
  if (!charity) {
    return { error: 'Charity profile not found', status: 404 };
  }

  const project = await Project.findOne({ where: { id: projectId, charity_id: charity.id } });
  if (!project) {
    return { error: 'Project not found', status: 404 };
  }

  if (status && !['active', 'completed'].includes(status)) {
    return { error: "Status must be 'active' or 'completed'", status: 400 };
  }

  await project.update({
    title: title || project.title,
    description: description || project.description,
    target_amount: target_amount ? Number(target_amount) : project.target_amount,
    status: status || project.status,
  });

  return { project };
};

module.exports = {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
};