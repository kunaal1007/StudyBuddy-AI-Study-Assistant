const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    const err = new Error("Token missing or unauthorized");
    err.statusCode = 401;
    return next(err);
  }

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    const error = new Error("Invalid or expired token");
    error.statusCode = 401;
    next(error);
  }
};

const checkAdmin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    return next();
  }
  const err = new Error("Admin access required");
  err.statusCode = 403;
  next(err);
};

module.exports = { verifyToken, checkAdmin };
