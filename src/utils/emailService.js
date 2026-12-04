const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: Number(process.env.EMAIL_PORT) === 465,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendEmail = async ({ to, subject, html, attachments = [] }) => {
  await transporter.sendMail({
    from: `"GiveBox" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
    attachments,
  });
};

// 1. Donation Confirmation Email (with Receipt PDF attached)
const sendDonationConfirmationEmail = async ({ donation, charity, receiptPath, receiptFileName }) => {
  const html = `
    <h2>Thank You for Your Donation, ${donation.donor_name}!</h2>
    <p>We have received your generous contribution to <strong>${charity.name}</strong>.</p>
    <ul>
      <li><strong>Amount:</strong> INR ${Number(donation.amount).toFixed(2)}</li>
      <li><strong>Receipt Number:</strong> ${donation.receipt_number}</li>
      <li><strong>Order ID:</strong> ${donation.order_id}</li>
    </ul>
    <p>Your official PDF receipt is attached to this email.</p>
    <p>— Team GiveBox</p>
  `;

  const attachments = receiptPath
    ? [{ filename: receiptFileName, path: receiptPath }]
    : [];

  await sendEmail({
    to: donation.donor_email,
    subject: `Donation Receipt (${donation.receipt_number}) - ${charity.name}`,
    html,
    attachments,
  });
};

// 2. Impact Update Notification Email (for later)
const sendImpactUpdateEmail = async ({ email, donorName, charityName, update }) => {
  const html = `
    <h2>New Impact Update from ${charityName}</h2>
    <p>Hi ${donorName},</p>
    <p><strong>${update.title}</strong></p>
    <p>${update.content}</p>
    ${update.funds_utilized ? `<p><strong>Funds Utilized:</strong> INR ${Number(update.funds_utilized).toFixed(2)}</p>` : ''}
    <p>Thank you for making this possible!</p>
    <p>— Team GiveBox</p>
  `;

  await sendEmail({
    to: email,
    subject: `Impact Update: ${update.title} - ${charityName}`,
    html,
  });
};

// 3. Charity Approval / Rejection Notification Email
const sendCharityStatusEmail = async ({ email, ownerName, charityName, status, reason }) => {
  const isApproved = status === 'approved';
  const html = `
    <h2>Charity Verification Update: ${charityName}</h2>
    <p>Hi ${ownerName},</p>
    <p>Your charity registration has been <strong>${status.toUpperCase()}</strong> by the GiveBox admin team.</p>
    ${isApproved
      ? '<p>Your charity is now live for donors, and you can log in to create projects and post impact updates.</p>'
      : `<p><strong>Reason:</strong> ${reason || 'Does not meet verification requirements.'}</p>`}
    <p>— Team GiveBox</p>
  `;

  await sendEmail({
    to: email,
    subject: `Your Charity "${charityName}" Has Been ${isApproved ? 'Approved' : 'Rejected'}`,
    html,
  });
};

module.exports = {
  sendEmail,
  sendDonationConfirmationEmail,
  sendImpactUpdateEmail,
  sendCharityStatusEmail,
};