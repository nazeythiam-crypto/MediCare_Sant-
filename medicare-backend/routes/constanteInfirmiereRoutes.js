const express = require('express');
const router = express.Router();
const constanteController = require('../controllers/constanteInfirmiereController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.route('/')
    .get(authorize('admin', 'responsable', 'medecin', 'infirmier', 'secretaire', 'patient'), constanteController.getAllConstantes)
    .post(authorize('admin', 'responsable', 'medecin', 'infirmier'), constanteController.createConstante);

router.route('/patient/:patientId')
    .get(authorize('admin', 'responsable', 'medecin', 'infirmier', 'secretaire', 'patient'), constanteController.getConstantesByPatient);

router.route('/:id')
    .delete(authorize('admin', 'responsable', 'infirmier'), constanteController.deleteConstante);

module.exports = router;
