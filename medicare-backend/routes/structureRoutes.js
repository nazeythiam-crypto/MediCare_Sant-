const express = require('express');
const router = express.Router();
const structureController = require('../controllers/structureController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);
router.route('/')
    .get(structureController.getStructures)
    // Seul un admin devrait pouvoir créer une structure
    .post(authorize('admin'), structureController.createStructure);

router.route('/:id')
    .get(structureController.getStructureById)
    .put(authorize('admin', 'responsable'), structureController.updateStructure)
    .delete(authorize('admin'), structureController.deleteStructure);

module.exports = router;
