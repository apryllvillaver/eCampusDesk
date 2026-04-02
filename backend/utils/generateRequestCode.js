const generateRequestCode = () => {
  const random = Math.floor(100000 + Math.random() * 900000);
  return `REQ-${Date.now()}-${random}`;
};

module.exports = generateRequestCode;