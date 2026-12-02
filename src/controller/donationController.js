const donationService = require("../service/donationService");


exports.initiateDonation = async (req, res) => {
  try {
    const result = await donationService.initiateDonation(req.user, req.body);
    if (result.error) {
      return res.status(result.status).json({ error: result.error });
    }
    return res.status(201).json(result);
  } catch (error) {
    console.error("Initiate donation error:", error.response?.data || error.message);
    return res.status(500).json({ error: "Failed to initiate donation" });
  }
};

exports.verifyDonation = async (req, res) => {
  try {
    const { order_id } = req.body || {};
    if (!order_id) {
      return res.status(400).json({ error: "order_id is required" });
    }
    const result = await donationService.verifyDonation(req.user.id, order_id);
    if (result.error) {
      return res.status(result.status).json({ error: result.error });
    }
    return res.status(200).json(result);
  } catch (error) {
    console.error("Verify donation error:", error.response?.data || error.message);
    return res.status(500).json({ error: "Failed to verify donation" });
  }
};


exports.getMyDonations = async (req, res) => {
  try {
    const donations = await donationService.getMyDonations(req.user.id);
    return res.status(200).json({ donations });
  } catch (error) {
    return res.status(500).json({ error: "Internal server error" });
  }
};

exports.getCharityDonations = async (req, res) => {
  try {
    const result = await donationService.getCharityDonations(req.user.id);
    if (result.error) {
      return res.status(result.status).json({ error: result.error });
    }
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ error: "Internal server error" });
  }
};


exports.downloadReceipt = async (req, res) => {
  try {
    const result = await donationService.getReceiptFile(req.params.id, req.user);
    if (result.error) {
      return res.status(result.status).json({ error: result.error });
    }
    return res.download(result.filePath, result.fileName);
  } catch (error) {
    console.error("Receipt download error:", error);
    return res.status(500).json({ error: "Failed to download receipt" });
  }
};