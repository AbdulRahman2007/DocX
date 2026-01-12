const roleCheck = (roles = []) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ msg: 'Unauthorized' });
  if (!Array.isArray(roles)) roles = [roles];
  if (roles.length && !roles.includes(req.user.role)) {
    return res.status(403).json({ msg: 'Forbidden: insufficient role' });
  }
  next();
};

module.exports = roleCheck;
