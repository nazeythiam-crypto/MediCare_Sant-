const nodemailer = require('nodemailer');

// Configuration du transporteur email (à configurer dans .env)
const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: false, // true pour 465, false pour autres ports
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

/**
 * Envoie un email
 * @param {string} to - Adresse email du destinataire
 * @param {string} subject - Sujet de l'email
 * @param {string} html - Contenu HTML de l'email
 * @returns {Promise<object>}
 */
const sendEmail = async (to, subject, html) => {
    try {
        if (!process.env.EMAIL_USER) {
            console.log(`[SIMULATION EMAIL] À destination de ${to}: ${subject}`);
            return { success: true, simulated: true };
        }

        const mailOptions = {
            from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
            to: to,
            subject: subject,
            html: html
        };

        const info = await transporter.sendMail(mailOptions);
        console.log(`Email envoyé avec succès (${info.messageId}) à ${to}`);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        logger.error(`Erreur d'envoi d'email à ${to}: ${error.message}`);
        return { success: false, error: error.message };
    }
};

module.exports = {
    sendEmail
};