const express = require('express');
const router = express.Router();
const paiementController = require('../controllers/paiementController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.route('/')
    .get(paiementController.getAllPaiements)
    .post(authorize('admin', 'responsable', 'secretaire'), paiementController.createPaiement);

router.route('/:id')
    .get(paiementController.getPaiementById);

module.exports = router;
