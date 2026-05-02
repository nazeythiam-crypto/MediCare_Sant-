const express = require('express');
const router = express.Router();
const consultationController = require('../controllers/consultationController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.route('/')
    .get(consultationController.getAllConsultations)
    .post(authorize('medecin'), consultationController.createConsultation);

router.route('/:id')
    .get(consultationController.getConsultationById)
    .put(authorize('medecin'), consultationController.updateConsultation)
    .delete(authorize('medecin'), consultationController.deleteConsultation);

module.exports = router;
