const express = require('express');
const router = express.Router();
const dossierMedicalController = require('../controllers/dossierMedicalController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.route('/')
    .get(dossierMedicalController.getAllDossiers)
    .post(authorize('medecin'), dossierMedicalController.createDossier);

router.route('/:id')
    .get(dossierMedicalController.getDossierById)
    .put(authorize('medecin'), dossierMedicalController.updateDossier)
    .delete(authorize('medecin'), dossierMedicalController.deleteDossier);

module.exports = router;
