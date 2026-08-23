const jwt = require('jsonwebtoken');
const User = require('../models/User');

function getTokenFromRequest(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.split(' ')[1];
  }

  const cookieHeader = req.headers.cookie || '';
  const cookies = Object.fromEntries(
    cookieHeader
      .split(';')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const index = part.indexOf('=');
        if (index === -1) return null;
        const key = part.slice(0, index);
        const value = part.slice(index + 1);
        return [key, decodeURIComponent(value)];
      })
      .filter(Boolean)
  );

  return cookies.token || null;
}

function requireAuth(req, res, next) {
  const token = getTokenFromRequest(req);

  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

function requireRole(...allowedRoles) {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    try {
      const user = await User.findById(req.user.id).select('role');
      if (!user || !allowedRoles.includes(user.role)) {
        return res.status(403).json({ message: 'Access denied for your role' });
      }
      req.user.role = user.role;
      next();
    } catch (error) {
      return res.status(500).json({ message: 'Unable to verify authorization' });
    }
  };
}

module.exports = { requireAuth, requireRole };
