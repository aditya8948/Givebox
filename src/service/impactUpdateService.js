const { ImpactUpdate, Charity, Project, Donation } = require('../models');
const { sendImpactUpdateEmail } = require('../utils/emailService');

// 1. Charity posts a new Impact Update & emails past donors
const createUpdate = async (userId, { project_id, title, content, funds_utilized }) => {
  if (!title || !content) {
    return { error: 'Title and content are required', status: 400 };
  }

  const charity = await Charity.findOne({ where: { user_id: userId } });
  if (!charity) {
    return { error: 'Charity profile not found', status: 404 };
  }

  if (charity.verification_status !== 'approved') {
    return { error: 'Only approved charities can post impact updates', status: 403 };
  }

  if (project_id) {
    const project = await Project.findOne({ where: { id: project_id, charity_id: charity.id } });
    if (!project) {
      return { error: 'Project not found for this charity', status: 404 };
    }
  }

  const update = await ImpactUpdate.create({
    charity_id: charity.id,
    project_id: project_id || null,
    title,
    content,
    funds_utilized: funds_utilized || null,
  });

  // Notify unique donors who made a successful donation to this charity
  try {
    const donations = await Donation.findAll({
      where: { charity_id: charity.id, payment_status: 'success' },
      attributes: ['donor_email', 'donor_name'],
    });

    // Deduplicate by email so a repeat donor only gets 1 email
    const uniqueDonors = new Map();
    for (const d of donations) {
      if (!uniqueDonors.has(d.donor_email)) {
        uniqueDonors.set(d.donor_email, d.donor_name);
      }
    }

    await Promise.allSettled(
      Array.from(uniqueDonors.entries()).map(([email, donorName]) =>
        sendImpactUpdateEmail({
          email,
          donorName,
          charityName: charity.name,
          update,
        })
      )
    );
  } catch (emailErr) {
    console.error('Failed to send impact update emails:', emailErr.message);
  }

  return { update, status: 201 };
};

// 2. Public: Get all Impact Updates for a Charity
const getUpdatesByCharity = async (charityId) => {
  return await ImpactUpdate.findAll({
    where: { charity_id: charityId },
    include: [{ model: Project, as: 'project', attributes: ['id', 'title'] }],
    order: [['createdAt', 'DESC']],
  });
};

// 3. Charity deletes its own Impact Update
const deleteUpdate = async (userId, updateId) => {
  const charity = await Charity.findOne({ where: { user_id: userId } });
  if (!charity) {
    return { error: 'Charity profile not found', status: 404 };
  }

  const update = await ImpactUpdate.findOne({
    where: { id: updateId, charity_id: charity.id },
  });
  if (!update) {
    return { error: 'Impact update not found', status: 404 };
  }

  await update.destroy();
  return { message: 'Impact update deleted successfully' };
};

module.exports = {
  createUpdate,
  getUpdatesByCharity,
  deleteUpdate,
};