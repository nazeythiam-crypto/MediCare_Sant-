const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.route('/')
    .get(authorize('admin', 'responsable', 'secretaire', 'patient'), notificationController.getAllNotifications)
    .post(authorize('admin', 'responsable', 'secretaire'), notificationController.createNotification);

module.exports = router;
