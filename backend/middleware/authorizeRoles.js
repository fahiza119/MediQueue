// Build a middleware that allows only the listed roles
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    // protect middleware must run first to set req.user
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "Access forbidden" });
    }

    // The user's role is allowed, so continue to the route
    next();
  };
};

module.exports = authorizeRoles;