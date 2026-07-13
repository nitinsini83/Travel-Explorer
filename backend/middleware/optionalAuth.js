const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../utils/jwtSecret');

/**
 * Attaches req.user when a valid Bearer token is present; otherwise req.user is null.
 */
module.exports = function optionalAuth(req, res, next) {
  req.user = null;
  const authHeader = req.header('Authorization');
  if (!authHeader) return next();
  const token = authHeader.split(' ')[1];
  if (!token) return next();
  try {
    req.user = jwt.verify(token, getJwtSecret());
  } catch {
    /* invalid or expired token — treat as anonymous */
  }
  next();
};
