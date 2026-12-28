const jwt = require("jsonwebtoken");

// Check that the request includes a Bearer token
const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authentication required" });
  }

  const token = authHeader.split(" ")[1];

  try {
    // Verify the signature and expiry, then pass the user details along
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;

    // Continue to the protected route
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

module.exports = protect;