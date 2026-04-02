const express = require('express');
const router = express.Router();
const { downloadBackup } = require('../controllers/backupController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/roleMiddleware');

router.get('/download', protect, adminOnly, downloadBackup);

module.exports = router;