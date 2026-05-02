const twilio = require('twilio');
const axios = require('axios');
const logger = require('./logger');

// ======= 1. NOTIFICATIONS SMS (TWILIO) =======
// Initialisation du client Twilio (à configurer dans .env)
const twilioClient = twilio(
    process.env.TWILIO_ACCOUNT_SID || 'AC_dummy_sid',
    process.env.TWILIO_AUTH_TOKEN || 'dummy_token'
);

/**
 * Envoie un SMS international via Twilio
 * @param {string} to - Numéro de téléphone au format international (ex: +22230000000)
 * @param {string} body - Contenu du message
 * @returns {Promise<object>}
 */
const sendInternationalSMS = async (to, body) => {
    try {
        if (!process.env.TWILIO_ACCOUNT_SID) {
            console.log(`[SIMULATION SMS] À destination de ${to}: ${body}`);
            return { success: true, simulated: true };
        }

        const message = await twilioClient.messages.create({
            body: body,
            from: process.env.TWILIO_PHONE_NUMBER || process.env.SMS_SENDER,
            to: to
        });

        console.log(`SMS envoyé avec succès (${message.sid}) à ${to}`);
        return { success: true, sid: message.sid };
    } catch (error) {
        logger.error(`Erreur d'envoi SMS à ${to}: ${error.message}`);
        return { success: false, error: error.message };
    }
};

// ======= 2. PAIEMENTS AUTOMATIQUES (MOBILE MONEY) =======
/**
 * Initialise une requête de paiement Mobile Money
 * Ceci est une structure générique pour s'intégrer avec des agrégateurs de paiement ou APIs locales (par exemple par WePay, GIMTel, etc.)
 * @param {string} phoneNumber - Numéro du client
 * @param {number} amount - Montant à facturer
 * @param {string} provider - 'bankily', 'masrvi', 'sedad'
 * @returns {Promise<object>}
 */
const initiateMobileMoneyPayment = async (phoneNumber, amount, provider) => {
    try {
        console.log(`Initialisation paiement ${provider} pour ${phoneNumber} d'un montant de ${amount}`);

        // EXEMPLE D'APPEL VERS UNE API EXTERNE (À adapter avec la vraie documentation locale)
        /*
        const response = await axios.post(process.env.MOBILE_MONEY_API_URL, {
          phone: phoneNumber,
          amount: amount,
          provider: provider,
          callback_url: `${process.env.APP_URL}/api/paiements/webhook`
        }, {
          headers: {
            'Authorization': `Bearer ${process.env.MOBILE_MONEY_API_KEY}`
          }
        });
        return response.data;
        */

        // Simulation de succès immédiat pour le développement
        const fakeTransactionId = `TXN_${provider.toUpperCase()}_${Date.now()}`;
        return {
            success: true,
            status: 'pending', // nécessitera une confirmation par WEBHOOK ou OTP
            transaction_id: fakeTransactionId,
            message: `Veuillez valider le paiement sur votre application ${provider}`
        };
    } catch (error) {
        logger.error(`Erreur d'initialisation du paiement ${provider}: ${error.message}`);
        return { success: false, error: error.message };
    }
};

module.exports = {
    sendInternationalSMS,
    initiateMobileMoneyPayment
};
