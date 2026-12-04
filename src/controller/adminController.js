const adminService = require('../service/adminService');

exports.getDashboardStats = async (req, res) => {
  try {
    const stats = await adminService.getDashboardStats();
    return res.status(200).json(stats);
  } catch (error) {
    console.error('Admin stats error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await adminService.getAllUsers(req.query);
    return res.status(200).json({ total: users.length, users });
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const result = await adminService.deleteUser(req.user.id, req.params.id);
    if (result.error) {
      return res.status(result.status).json({ error: result.error });
    }
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getAllCharities = async (req, res) => {
  try {
    const charities = await adminService.getAllCharitiesForAdmin(req.query);
    return res.status(200).json({ total: charities.length, charities });
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
};