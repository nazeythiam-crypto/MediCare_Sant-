const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patientController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Toutes les routes patients nécessitent d'être connecté
router.use(protect);

router.route('/')
    .get(authorize('responsable', 'medecin', 'infirmier', 'radiologue', 'laborantin', 'secretaire', 'patient'), patientController.getAllPatients)
    .post(authorize('responsable', 'secretaire'), patientController.createPatient);

router.put('/me', authorize('patient'), patientController.updateMyPatient);

router.route('/:id')
    .get(authorize('responsable', 'medecin', 'infirmier', 'radiologue', 'laborantin', 'secretaire', 'patient'), patientController.getPatientById)
    .put(authorize('responsable', 'secretaire'), patientController.updatePatient)
    .delete(authorize('responsable'), patientController.deletePatient);

module.exports = router;
