const impactUpdateService = require('../service/impactUpdateService');

exports.createUpdate = async (req, res) => {
  try {
    const result = await impactUpdateService.createUpdate(req.user.id, req.body || {});
    if (result.error) {
      return res.status(result.status).json({ error: result.error });
    }
    return res.status(201).json({
      message: 'Impact update posted and donors notified.',
      update: result.update,
    });
  } catch (error) {
    console.error('Create impact update error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getUpdatesByCharity = async (req, res) => {
  try {
    const updates = await impactUpdateService.getUpdatesByCharity(req.params.charityId);
    return res.status(200).json({ total: updates.length, updates });
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
};

exports.deleteUpdate = async (req, res) => {
  try {
    const result = await impactUpdateService.deleteUpdate(req.user.id, req.params.id);
    if (result.error) {
      return res.status(result.status).json({ error: result.error });
    }
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
};