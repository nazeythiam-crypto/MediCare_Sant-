const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '../.env') });

const { Op } = require('sequelize');
const RendezVous = require('../models/RendezVous');
const Patient = require('../models/Patient');
const Utilisateur = require('../models/Utilisateur');
const Structure = require('../models/Structure');
const { sendInternationalSMS } = require('../utils/externalServices');

/**
 * Script to send consultation reminders to patients and secretaries 24h before the appointment.
 * Run this script daily (e.g., via cron).
 */
const sendReminders = async () => {
    try {
        console.log('--- Démarrage de l\'envoi des rappels de consultation ---');
        
        // 1. Définir la plage de temps (Demain)
        const tomorrowStart = new Date();
        tomorrowStart.setDate(tomorrowStart.getDate() + 1);
        tomorrowStart.setHours(0, 0, 0, 0);
        
        const tomorrowEnd = new Date();
        tomorrowEnd.setDate(tomorrowEnd.getDate() + 1);
        tomorrowEnd.setHours(23, 59, 59, 999);
        
        console.log(`Recherche des rendez-vous entre ${tomorrowStart.toISOString()} et ${tomorrowEnd.toISOString()}`);

        // 2. Trouver tous les rendez-vous confirmés pour demain qui n'ont pas encore reçu de notification
        const rvs = await RendezVous.findAll({
            where: {
                date_heure: {
                    [Op.between]: [tomorrowStart, tomorrowEnd]
                },
                statut: 'confirme',
                notification_envoyee: false
            },
            include: [
                { model: Patient, as: 'patient' },
                { model: Utilisateur, as: 'medecin' },
                { model: Structure, as: 'structure' }
            ]
        });

        console.log(`${rvs.length} rendez-vous trouvés.`);

        for (const rv of rvs) {
            const dateStr = new Date(rv.date_heure).toLocaleDateString('fr-FR');
            const hourStr = new Date(rv.date_heure).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

            // --- Rappel au Patient ---
            if (rv.patient && rv.patient.telephone_urgence) {
                const patientMsg = `Rappel: Votre consultation chez MediCare Santé (${rv.structure.nom}) est prévue demain le ${dateStr} à ${hourStr}.`;
                
                // Formatage du numéro pour Twilio (Mauritanie par défaut si pas de préfixe)
                let phone = rv.patient.telephone_urgence.toString().replace(/\s+/g, '');
                if (!phone.startsWith('+') && !phone.startsWith('00')) {
                    phone = '+222' + phone;
                }

                console.log(`Envoi du rappel au patient ${rv.patient.nom} (${phone})...`);
                await sendInternationalSMS(phone, patientMsg);
            }

            // --- Rappel au Secrétaire ---
            // On cherche les secrétaires de la structure du rendez-vous
            const secretaries = await Utilisateur.findAll({
                where: {
                    role: 'secretaire',
                    structure_id: rv.structure_id
                }
            });

            for (const secretary of secretaries) {
                if (secretary.telephone) {
                    const secretaryMsg = `Rappel Secrétaire: Consultation de ${rv.patient.prenom} ${rv.patient.nom} prévue demain le ${dateStr} à ${hourStr} avec Dr ${rv.medecin.nom}.`;
                    
                    let secPhone = secretary.telephone.toString().replace(/\s+/g, '');
                    if (!secPhone.startsWith('+') && !secPhone.startsWith('00')) {
                        secPhone = '+222' + secPhone;
                    }

                    console.log(`Envoi du rappel au secrétaire ${secretary.nom} (${secPhone})...`);
                    await sendInternationalSMS(secPhone, secretaryMsg);
                }
            }

            // 3. Marquer le rendez-vous comme notifié
            await rv.update({ notification_envoyee: true });
        }

        logger.info('--- Fin de l\'envoi des rappels ---');
        process.exit(0);
    } catch (error) {
        logger.error('Erreur lors de l\'envoi des rappels: ' + (error.message || error));
        process.exit(1);
    }
};

sendReminders();
