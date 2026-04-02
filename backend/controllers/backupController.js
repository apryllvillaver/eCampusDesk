const User = require('../models/User');
const Service = require('../models/Service');
const Request = require('../models/Request');

const downloadBackup = async (req, res) => {
  try {
    const [users, services, requests] = await Promise.all([
      User.find().select('-password'),
      Service.find(),
      Request.find()
        .populate('student', 'name email studentId course role')
        .populate('service', 'name office'),
    ]);

    const backupData = {
      exportedAt: new Date().toISOString(),
      system: 'eCampus Desk',
      collections: {
        users,
        services,
        requests,
      },
    };

    const filename = `ecampusdesk-backup-${new Date()
      .toISOString()
      .replace(/[:.]/g, '-')}.json`;

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    res.status(200).send(JSON.stringify(backupData, null, 2));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { downloadBackup };