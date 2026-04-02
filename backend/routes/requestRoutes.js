const express = require('express');
const router = express.Router();
const {
  createRequest,
  getMyRequests,
  getAllRequests,
  getArchivedRequests,
  getRequestById,
  updateRequest,
  deleteRequest,
  updateRequestStatus,
  archiveRequest,
  verifyRequestByCode,
} = require('../controllers/requestController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/roleMiddleware');

router.post('/', protect, createRequest);
router.get('/my', protect, getMyRequests);
router.get('/verify/:requestCode', verifyRequestByCode);
router.get('/archive/all', protect, adminOnly, getArchivedRequests);
router.get('/', protect, adminOnly, getAllRequests);
router.get('/:id', protect, getRequestById);
router.put('/:id', protect, updateRequest);
router.delete('/:id', protect, deleteRequest);
router.patch('/:id/status', protect, adminOnly, updateRequestStatus);
router.patch('/:id/archive', protect, adminOnly, archiveRequest);

module.exports = router;