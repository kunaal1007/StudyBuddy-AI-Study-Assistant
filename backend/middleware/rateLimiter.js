const requestCounts = new Map();

const customRateLimiter = (req, res, next) => {
  const userId = req.user.id;
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxRequests = 5;

  if (!requestCounts.has(userId)) {
    requestCounts.set(userId, []);
  }

  const timestamps = requestCounts.get(userId).filter(time => now - time < windowMs);
  if (timestamps.length >= maxRequests) {
    const err = new Error('Too many AI requests! Please wait 1 minute.');
    err.statusCode = 429;
    return next(err);
  }

  timestamps.push(now);
  requestCounts.set(userId, timestamps);
  next();
};

module.exports = customRateLimiter;
