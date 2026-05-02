const express = require('express');
const router = express.Router();
const imagerieController = require('../controllers/imagerieController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const upload = require('../middleware/upload');

router.use(protect);

router.route('/')
    .get(authorize('admin', 'responsable', 'medecin', 'infirmier', 'radiologue', 'secretaire', 'patient'), imagerieController.getAllImageries)
    .post(authorize('admin', 'responsable', 'medecin'), imagerieController.createImagerie);

router.route('/:id')
    .get(authorize('admin', 'responsable', 'medecin', 'infirmier', 'radiologue', 'secretaire', 'patient'), imagerieController.getImagerieById)
    .put(authorize('admin', 'responsable', 'medecin', 'radiologue'), upload.single('image'), imagerieController.updateImagerie);

module.exports = router;
