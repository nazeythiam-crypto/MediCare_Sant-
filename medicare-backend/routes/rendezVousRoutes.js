const express = require('express');
const router = express.Router();
const rendezVousController = require('../controllers/rendezVousController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.route('/')
    .get(rendezVousController.getAllRendezVous)
    .post(rendezVousController.createRendezVous);

router.route('/:id')
    .get(rendezVousController.getRendezVousById)
    .put(authorize('admin', 'responsable', 'medecin', 'secretaire'), rendezVousController.updateRendezVous)
    .delete(authorize('admin', 'responsable', 'secretaire'), rendezVousController.deleteRendezVous);

router.route('/:id/statut')
    .patch(authorize('admin', 'responsable', 'medecin', 'secretaire', 'patient'), rendezVousController.updateRendezVousStatut);

module.exports = router;
