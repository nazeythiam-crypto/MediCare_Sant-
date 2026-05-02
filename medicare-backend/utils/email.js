const nodemailer = require('nodemailer');
const logger = require('./logger');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER, 
    pass: process.env.EMAIL_PASS, 
  },
});

const sendEmail = async (options) => {
  try {
    const mailOptions = {
      from: `"MediCare Santé" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
      to: options.email,
      subject: options.subject,
      html: options.html,
    };

    await transporter.sendMail(mailOptions);
    logger.info(`Email envoyé avec succès à ${options.email}`);
  } catch (error) {
    logger.error('Erreur lors de l\'envoi de l\'email: ' + (error.message || error));
    throw new Error('Erreur d\'envoi de l\'email.');
  }
};

module.exports = sendEmail;
