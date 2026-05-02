const express = require('express');
const router = express.Router();

// Route de test
router.get('/', (req, res) => {
    res.json({
        message: 'Routes API fonctionnelles',
        timestamp: new Date().toISOString(),
        routes_disponibles: [
            '/api/test/hello',
            '/api/test/ping',
            '/api/test/echo'
        ]
    });
});

// Route hello
router.get('/hello', (req, res) => {
    res.json({ message: 'Bonjour depuis l\'API !' });
});

// Route ping
router.get('/ping', (req, res) => {
    res.json({
        message: 'pong',
        time: Date.now()
    });
});

// Route echo avec paramètre
router.get('/echo/:texte', (req, res) => {
    res.json({
        vous_avez_dit: req.params.texte,
        longueur: req.params.texte.length
    });
});

module.exports = router;