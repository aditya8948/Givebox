const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

const RECEIPTS_DIR = path.join(process.cwd(), 'receipts');

const generateDonationReceipt = ({ donation, charity, project }) => {
  return new Promise((resolve, reject) => {
    try {
      if (!fs.existsSync(RECEIPTS_DIR)) {
        fs.mkdirSync(RECEIPTS_DIR, { recursive: true });
      }

      const fileName = `${donation.receipt_number}.pdf`;
      const filePath = path.join(RECEIPTS_DIR, fileName);

      const doc = new PDFDocument({ margin: 50 });
      const stream = fs.createWriteStream(filePath);

      doc.pipe(stream);

      // Header
      doc
        .fontSize(22)
        .text('GiveBox - Official Donation Receipt', { align: 'center' })
        .moveDown(0.5);

      doc
        .fontSize(10)
        .fillColor('#555555')
        .text(`Receipt No: ${donation.receipt_number}`, { align: 'center' })
        .text(`Date: ${new Date(donation.updatedAt || donation.createdAt).toDateString()}`, { align: 'center' })
        .moveDown(1.5);

      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke('#cccccc').moveDown(1);

      // Donor Details
      doc.fillColor('#000000').fontSize(13).text('Donor Details', { underline: true }).moveDown(0.4);
      doc.fontSize(11)
        .text(`Name: ${donation.donor_name}`)
        .text(`Email: ${donation.donor_email}`)
        .moveDown(1);

      // Organization Details
      doc.fontSize(13).text('Organization Details', { underline: true }).moveDown(0.4);
      doc.fontSize(11)
        .text(`Charity: ${charity.name}`)
        .text(`Registration No: ${charity.registration_number}`)
        .text(`Location: ${charity.city}, ${charity.state}`);

      if (project) {
        doc.text(`Project: ${project.title}`);
      }
      doc.moveDown(1);

      // Payment Summary
      doc.fontSize(13).text('Payment Summary', { underline: true }).moveDown(0.4);
      doc.fontSize(11)
        .text(`Amount Donated: INR ${Number(donation.amount).toFixed(2)}`)
        .text(`Order ID: ${donation.order_id}`)
        .text(`Payment ID: ${donation.payment_id || 'N/A'}`)
        .text(`Status: ${donation.payment_status.toUpperCase()}`)
        .moveDown(2);

      // Footer
      doc
        .fontSize(10)
        .fillColor('#666666')
        .text('Thank you for your support!', { align: 'center' });

      doc.end();

      stream.on('finish', () => resolve({ filePath, fileName }));
      stream.on('error', (err) => reject(err));
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = { generateDonationReceipt };