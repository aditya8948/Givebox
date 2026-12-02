const { Donation, Charity, Project, sequelize } = require('../models');
const axios = require("axios");


const CASHFREE_APP_ID = process.env.CASHFREE_APP_ID;
const CASHFREE_SECRET_KEY = process.env.CASHFREE_SECRET_KEY;
const CASHFREE_API_URL = process.env.CASHFREE_API_URL; 

const cashfreeHeaders = {
  "Content-Type": "application/json",
  "x-client-id": CASHFREE_APP_ID,
  "x-client-secret": CASHFREE_SECRET_KEY,
  "x-api-version": "2023-08-01",
};


// create cashfree order and pendinf donation

const initiateDonation = async (user, { charity_id, project_id, amount, phone }) => {
  if (!charity_id || !amount || Number(amount) <= 0) {
    return { error: "Valid charity_id and amount are required", status: 400 };
  }

  const charity = await Charity.findOne({
    where: { id: charity_id, verification_status: "approved" },
  });
  if (!charity) {
    return { error: "Charity not found or not approved", status: 404 };
  }

  if (project_id) {
    const project = await Project.findOne({ where: { id: project_id, charity_id } });
    if (!project) {
      return { error: "Project not found for this charity", status: 404 };
    }
  }

  const orderId = "order_" + Date.now();

  const response = await axios.post(
    CASHFREE_API_URL,
    {
      order_id: orderId,
      order_amount: Number(amount),
      order_currency: "INR",
      customer_details: {
        customer_id: String(user.id),
        customer_name: user.full_name || "Donor",
        customer_email: user.email,
        customer_phone: phone || "9999999999",
      },
      order_meta: {
        return_url: "http://localhost:5000/donate.html?order_id={order_id}",
      },
    },
    { headers: cashfreeHeaders }
  );

  await Donation.create({
    user_id: user.id,
    charity_id,
    project_id: project_id || null,
    donor_name: user.full_name,
    donor_email: user.email,
    amount: Number(amount),
    payment_status: "pending",
    order_id: orderId,
  });

  return {
    orderId,
    paymentSessionId: response.data.payment_session_id,
  };
};


// verify payment with ashfree and update dontion

const verifyDonation = async (userId, orderId) => {
  const donation = await Donation.findOne({ where: { order_id: orderId, user_id: userId } });
  if (!donation) {
    return { error: "Order not found", status: 404 };
  }

  if (donation.payment_status === "success") {
    return { success: true, message: "Already verified", donation };
  }

  const response = await axios.get(`${CASHFREE_API_URL}/${orderId}`, {
    headers: cashfreeHeaders,
  });

  let isPaid = response.data.order_status === "PAID";
  let paymentId = null;

  if (isPaid || !isPaid) {
    try {
      const paymentsRes = await axios.get(`${CASHFREE_API_URL}/${orderId}/payments`, {
        headers: cashfreeHeaders,
      });
      if (Array.isArray(paymentsRes.data)) {
        const successPayment = paymentsRes.data.find((p) => p.payment_status === "SUCCESS");
        if (successPayment) {
          isPaid = true;
          paymentId = String(successPayment.cf_payment_id);
        }
      }
    } catch (err) {
      console.error("Error fetching payments list:", err.message);
    }
  }

  if (isPaid) {
    const receiptNumber = `REC-${new Date().getFullYear()}-${donation.id}`;

    await sequelize.transaction(async (t) => {
      await donation.update(
        {
          payment_status: "success",
          payment_id: paymentId,
          receipt_number: receiptNumber,
        },
        { transaction: t }
      );

      if (donation.project_id) {
        await Project.increment("raised_amount", {
          by: Number(donation.amount),
          where: { id: donation.project_id },
          transaction: t,
        });
      }
    });

    return { success: true, message: "Donation successful", donation };
  } else {
    await donation.update({ payment_status: "failed" });
    return { success: false, message: "Donation payment failed" };
  }
};


//  Donor's Past Donations
const getMyDonations = async (userId) => {
  return await Donation.findAll({
    where: { user_id: userId },
    include: [
      { model: Charity, as: "charity", attributes: ["id", "name", "category", "city"] },
      { model: Project, as: "project", attributes: ["id", "title"] },
    ],
    order: [["createdAt", "DESC"]],
  });
};


//  Charity's Received Donations
const getCharityDonations = async (userId) => {
  const charity = await Charity.findOne({ where: { user_id: userId } });
  if (!charity) {
    return { error: "Charity profile not found", status: 404 };
  }

  const donations = await Donation.findAll({
    where: { charity_id: charity.id, payment_status: "success" },
    order: [["createdAt", "DESC"]],
  });

  const totalRaised = donations.reduce((sum, d) => sum + Number(d.amount), 0);
  return { charity_name: charity.name, totalRaised, donations };
};


module.exports = {
  initiateDonation,
  verifyDonation,
  getMyDonations,
  getCharityDonations,
};