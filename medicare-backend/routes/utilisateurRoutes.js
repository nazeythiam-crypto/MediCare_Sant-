const express = require('express');
const router = express.Router();
const utilisateurController = require('../controllers/utilisateurController');
const medecinDisponibiliteController = require('../controllers/medecinDisponibiliteController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect); // Toutes ces routes nécessitent d'être connecté

// Endpoint public (accessible à tous les users connectés) pour récupérer les utilisateurs par rôle
router.get('/by-role', utilisateurController.getUsersByRole);

// Doit être avant /:id sinon "me" est capturé comme id
router.put('/me', utilisateurController.updateOwnProfile);

router.route('/')
    .get(authorize('admin', 'responsable'), utilisateurController.getAllUsers)
    .post(authorize('admin', 'responsable'), utilisateurController.createUser);

router.get(
    '/:id/disponibilites',
    authorize('admin', 'responsable', 'medecin', 'secretaire', 'patient'),
    medecinDisponibiliteController.getDisponibilites
);
router.put(
    '/:id/disponibilites',
    authorize('admin', 'responsable'),
    medecinDisponibiliteController.replaceDisponibilites
);

router.route('/:id')
    .get(authorize('admin', 'responsable'), utilisateurController.getUserById)
    .put(authorize('admin', 'responsable'), utilisateurController.updateUser)
    .delete(authorize('admin', 'responsable'), utilisateurController.deleteUser);

module.exports = router;
