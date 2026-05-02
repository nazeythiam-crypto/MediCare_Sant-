const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const path = require('path');
const logger = require('./utils/logger');
const swaggerUi = require('swagger-ui-express');
const swaggerDocs = require('./config/swagger.js');

dotenv.config();

const fs = require('fs');
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
    logger.info('📁 Dossier uploads créé.');
}

const app = express();

// Middleware de sécurité
app.use(helmet());

const allowedOrigins = process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',')
    : ['http://localhost:3000', 'http://localhost:5173'];
app.use(cors({
    origin: allowedOrigins,
    credentials: true
}));

// Limiteur de requêtes
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limite chaque IP à 100 requêtes par windowMs
});
app.use('/api/', limiter);

// Middleware pour parser le JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Dossier statique pour les uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Documentation Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// Base de données
const sequelize = require('./config/database');
// Charger tous les modèles (y compris EvolutionJournaliere pour les associations)
require('./models/EvolutionJournaliere');
require('./models/MedecinDisponibilite');
// tester la connexion puis synchroniser les modèles (création des tables si nécessaires)
sequelize.authenticate()
    .then(() => {
        logger.info('✅ Connexion à MySQL établie avec succès.');
        if (process.env.NODE_ENV === 'production') {
            logger.warn('⚠️ En production, utilisez des migrations plutôt que sequelize.sync()');
            return sequelize.sync({ alter: false });
        }
        
        // Disable alter during tests to avoid conflicts and slowdowns
        if (process.env.NODE_ENV === 'test') {
            return sequelize.sync(); 
        }

        // En dev (par défaut) : on évite alter: true pour l'instant pour plus de sécurité et de vélocité
        return sequelize.sync();
    })
    .then(() => {
        logger.info('🔄 Modèles synchronisés avec la base de données.');
    })
    .catch(err => {
        logger.error('❌ Erreur de connexion ou de synchronisation MySQL:', err.message || err);
        logger.error('   → Vérifiez : MySQL démarré, base "medicare_pro" créée, .env (DB_HOST, DB_USER, DB_PASSWORD, DB_NAME)');
    });

// Import des routes
const testRoutes = require('./routes/testRoutes');
const authRoutes = require('./routes/authRoutes');
const structureRoutes = require('./routes/structureRoutes');
const utilisateurRoutes = require('./routes/utilisateurRoutes');
const patientRoutes = require('./routes/patientRoutes');
const rendezVousRoutes = require('./routes/rendezVousRoutes');
const consultationRoutes = require('./routes/consultationRoutes');
const dossierMedicalRoutes = require('./routes/dossierMedicalRoutes');
const analyseRoutes = require('./routes/analyseRoutes');
const imagerieRoutes = require('./routes/imagerieRoutes');
const constanteInfirmiereRoutes = require('./routes/constanteInfirmiereRoutes');
const evolutionJournaliereRoutes = require('./routes/evolutionJournaliereRoutes');
const paiementRoutes = require('./routes/paiementRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const statsRoutes = require('./routes/statsRoutes');
const medecinDisponibiliteRoutes = require('./routes/medecinDisponibiliteRoutes');

// Limiteur de requêtes strict pour l'authentification
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // limite chaque IP à 5 tentatives de connexion/inscription par windowMs
    message: 'Trop de tentatives d\'authentification. Réessayez dans 15 minutes.'
});

// Utilisation des routes
app.use('/api/auth', authLimiter);
// app.use('/api/test', testRoutes); // Désactivé en production
app.use('/api/auth', authRoutes);
app.use('/api/structures', structureRoutes);
app.use('/api/utilisateurs', utilisateurRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/rendez-vous', rendezVousRoutes);
app.use('/api/consultations', consultationRoutes);
app.use('/api/dossiers-medicaux', dossierMedicalRoutes);
app.use('/api/analyses', analyseRoutes);
app.use('/api/imageries', imagerieRoutes);
app.use('/api/constantes', constanteInfirmiereRoutes);
app.use('/api/evolutions-journalieres', evolutionJournaliereRoutes);
app.use('/api/paiements', paiementRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/medecin-disponibilites', medecinDisponibiliteRoutes);

// Route de base (UNE SEULE fois)
app.get('/', (req, res) => {
    res.json({
        message: 'Bienvenue sur l\'API MediCare Santé',
        version: '1.0.0',
        status: 'online',
        documentation: '/api-docs',
        endpoints: {
            apiDocs: '/api-docs',
            auth: '/api/auth',
            structures: '/api/structures',
            utilisateurs: '/api/utilisateurs',
            patients: '/api/patients',
            rendez_vous: '/api/rendez-vous',
            consultations: '/api/consultations',
            dossiers_medicaux: '/api/dossiers-medicaux',
            analyses: '/api/analyses',
            imageries: '/api/imageries',
            constantes: '/api/constantes',
            evolutions_journalieres: '/api/evolutions-journalieres',
            paiements: '/api/paiements',
            notifications: '/api/notifications',
            stats: '/api/stats',
            medecin_disponibilites: '/api/medecin-disponibilites'
        }
    });
});

// Gestion des erreurs 404
app.use((req, res) => {
    res.status(404).json({
        message: 'Route non trouvée',
        hint: 'Vérifiez l\'URL ou consultez / pour voir les endpoints disponibles'
    });
});

// Gestion globale des erreurs
app.use((err, req, res, next) => {
    logger.error('❌ Erreur serveur:', err.stack);
    res.status(500).json({
        message: 'Erreur serveur',
        error: process.env.NODE_ENV === 'development' ? err.message : 'Une erreur est survenue'
    });
});

// Démarrage du serveur si exécuté directement (pas via les tests Jest)
if (require.main === module) {
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
        logger.info(`🚀 Serveur démarré sur le port ${PORT}`);
        logger.info(`📝 Mode: ${process.env.NODE_ENV || 'development'}`);
        logger.info(`🔗 Documentation: http://localhost:${PORT}/api-docs`);
    });
}
module.exports = app;
