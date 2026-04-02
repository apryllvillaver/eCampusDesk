const Request = require('../models/Request');
const Service = require('../models/Service');
const generateRequestCode = require('../utils/generateRequestCode');

// @desc    Create request
// @route   POST /api/requests
// @access  Private
const createRequest = async (req, res) => {
  try {
    const { service, purpose } = req.body;

    if (!service || !purpose) {
      return res.status(400).json({ message: 'Service and purpose are required' });
    }

    const serviceExists = await Service.findById(service);

    if (!serviceExists) {
      return res.status(404).json({ message: 'Selected service not found' });
    }

    const requestCode = generateRequestCode();

    const request = await Request.create({
      requestCode,
      student: req.user._id,
      service,
      purpose,
      qrValue: requestCode,
    });

    const populatedRequest = await Request.findById(request._id)
      .populate('student', 'name email studentId course')
      .populate('service', 'name office');

    res.status(201).json(populatedRequest);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged-in student's requests
// @route   GET /api/requests/my
// @access  Private
const getMyRequests = async (req, res) => {
  try {
    const requests = await Request.find({
      student: req.user._id,
      archived: { $ne: true },
    })
      .populate('service', 'name office')
      .sort({ createdAt: -1 });

    res.status(200).json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all active requests (admin)
// @route   GET /api/requests
// @access  Private/Admin
const getAllRequests = async (req, res) => {
  try {
    const { search = '' } = req.query;

    const query = {
      archived: { $ne: true },
    };

    if (search) {
      query.$or = [
        { requestCode: { $regex: search, $options: 'i' } },
        { purpose: { $regex: search, $options: 'i' } },
        { status: { $regex: search, $options: 'i' } },
      ];
    }

    const requests = await Request.find(query)
      .populate('student', 'name email studentId course')
      .populate('service', 'name office')
      .sort({ createdAt: -1 });

    res.status(200).json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get archived requests (admin)
// @route   GET /api/requests/archive/all
// @access  Private/Admin
const getArchivedRequests = async (req, res) => {
  try {
    const requests = await Request.find({ archived: true })
      .populate('student', 'name email studentId course')
      .populate('service', 'name office')
      .sort({ updatedAt: -1 });

    res.status(200).json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single request by ID
// @route   GET /api/requests/:id
// @access  Private
const getRequestById = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate('student', 'name email studentId course')
      .populate('service', 'name office');

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    const isOwner = request.student._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.status(200).json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update request
// @route   PUT /api/requests/:id
// @access  Private
const updateRequest = async (req, res) => {
  try {
    const { service, purpose } = req.body;

    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    const isOwner = request.student.toString() === req.user._id.toString();

    if (!isOwner) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (request.status !== 'Pending') {
      return res.status(400).json({ message: 'Only pending requests can be updated' });
    }

    if (service) {
      const serviceExists = await Service.findById(service);
      if (!serviceExists) {
        return res.status(404).json({ message: 'Selected service not found' });
      }
      request.service = service;
    }

    request.purpose = purpose || request.purpose;

    const updatedRequest = await request.save();

    const populatedRequest = await Request.findById(updatedRequest._id)
      .populate('student', 'name email studentId course')
      .populate('service', 'name office');

    res.status(200).json(populatedRequest);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete request
// @route   DELETE /api/requests/:id
// @access  Private
const deleteRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    const isOwner = request.student.toString() === req.user._id.toString();

    if (!isOwner) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (request.status !== 'Pending') {
      return res.status(400).json({ message: 'Only pending requests can be deleted' });
    }

    await request.deleteOne();

    res.status(200).json({ message: 'Request deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update request status
// @route   PATCH /api/requests/:id/status
// @access  Private/Admin
const updateRequestStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = ['Pending', 'Approved', 'Rejected', 'Claimed'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    request.status = status;

    const updatedRequest = await request.save();

    const populatedRequest = await Request.findById(updatedRequest._id)
      .populate('student', 'name email studentId course')
      .populate('service', 'name office');

    res.status(200).json(populatedRequest);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Archive request
// @route   PATCH /api/requests/:id/archive
// @access  Private/Admin
const archiveRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    request.archived = true;
    await request.save();

    res.status(200).json({ message: 'Request archived successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify request by request code
// @route   GET /api/requests/verify/:requestCode
// @access  Public
const verifyRequestByCode = async (req, res) => {
  try {
    const request = await Request.findOne({
      requestCode: req.params.requestCode,
    })
      .populate('student', 'name email studentId course')
      .populate('service', 'name office');

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    res.status(200).json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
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
};