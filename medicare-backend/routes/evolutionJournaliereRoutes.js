const express = require('express');
const router = express.Router();
const evolutionController = require('../controllers/evolutionJournaliereController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);
router.use(authorize('medecin')); // Acte réservé au médecin (comme dossiers/consultations)

router.get('/dossier/:dossierId', evolutionController.getByDossier);
router.post('/', evolutionController.create);
router.put('/:id', evolutionController.update);
router.delete('/:id', evolutionController.delete);

module.exports = router;
