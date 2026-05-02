const express = require('express');
const router = express.Router();
const analyseController = require('../controllers/analyseController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.route('/')
    .get(authorize('admin', 'responsable', 'medecin', 'infirmier', 'laborantin', 'secretaire', 'patient'), analyseController.getAllAnalyses)
    .post(authorize('admin', 'responsable', 'medecin'), analyseController.createAnalyse);

router.route('/:id')
    .get(authorize('admin', 'responsable', 'medecin', 'infirmier', 'laborantin', 'secretaire', 'patient'), analyseController.getAnalyseById)
    .put(authorize('admin', 'responsable', 'medecin', 'laborantin'), analyseController.updateAnalyse)
    .delete(authorize('admin', 'responsable'), analyseController.deleteAnalyse);

module.exports = router;
