const jwt = require('jsonwebtoken');

/**
 * توليد JWT Token
 * @param {string} id - معرف المستخدم
 * @returns {string} token
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

module.exports = generateToken;