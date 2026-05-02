const express = require('express');
const router = express.Router();
const medecinDisponibiliteController = require('../controllers/medecinDisponibiliteController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Exposition dédiée du module conformément au cahier des charges.
router.use(protect);

router.route('/:id')
    .get(authorize('admin', 'responsable', 'medecin', 'secretaire'), medecinDisponibiliteController.getDisponibilites)
    .post(authorize('admin', 'responsable'), medecinDisponibiliteController.createDisponibilites)
    .put(authorize('admin', 'responsable'), medecinDisponibiliteController.replaceDisponibilites)
    .delete(authorize('admin', 'responsable'), medecinDisponibiliteController.deleteDisponibilites);

module.exports = router;
