const { User, Charity, Donation } = require('../models');

// 1. Platform Overview Stats
const getDashboardStats = async () => {
  const [totalUsers, pendingCharities, approvedCharities, rejectedCharities, totalDonations, totalRaised] =
    await Promise.all([
      User.count(),
      Charity.count({ where: { verification_status: 'pending' } }),
      Charity.count({ where: { verification_status: 'approved' } }),
      Charity.count({ where: { verification_status: 'rejected' } }),
      Donation.count({ where: { payment_status: 'success' } }),
      Donation.sum('amount', { where: { payment_status: 'success' } }),
    ]);

  return {
    totalUsers,
    charities: {
      pending: pendingCharities,
      approved: approvedCharities,
      rejected: rejectedCharities,
    },
    donations: {
      successfulCount: totalDonations,
      totalAmountRaised: Number(totalRaised || 0),
    },
  };
};

// 2. List All Users (optional filter by ?role=donor|charity|admin)
const getAllUsers = async ({ role }) => {
  const where = {};
  if (role) {
    where.role = role;
  }

  return await User.findAll({
    where,
    attributes: ['id', 'full_name', 'email', 'role', 'createdAt'],
    order: [['createdAt', 'DESC']],
  });
};

// 3. Delete a User (prevent Admin from deleting themselves)
const deleteUser = async (adminId, targetUserId) => {
  if (Number(adminId) === Number(targetUserId)) {
    return { error: 'You cannot delete your own admin account', status: 400 };
  }

  const user = await User.findByPk(targetUserId);
  if (!user) {
    return { error: 'User not found', status: 404 };
  }

  await user.destroy();
  return { message: 'User deleted successfully' };
};

// 4. List All Charities (optional filter by ?status=pending|approved|rejected)
const getAllCharitiesForAdmin = async ({ status }) => {
  const where = {};
  if (status) {
    where.verification_status = status;
  }

  return await Charity.findAll({
    where,
    include: [
      {
        model: User,
        as: 'owner',
        attributes: ['id', 'full_name', 'email'],
      },
    ],
    order: [['createdAt', 'DESC']],
  });
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  deleteUser,
  getAllCharitiesForAdmin,
};