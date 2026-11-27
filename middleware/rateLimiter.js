const userHits = new Map();

const aiRateLimit = (req, res, next) => {
  const userId = req.user.id;
  const currentTime = Date.now();
  const windowTime = 60 * 1000;
  const limit = 5;

  const recentHits = (userHits.get(userId) || []).filter(
    (timestamp) => currentTime - timestamp < windowTime
  );

  if (recentHits.length >= limit) {
    const err = new Error("Rate limit exceeded: max 5 AI requests per minute");
    err.statusCode = 429;
    return next(err);
  }

  recentHits.push(currentTime);
  userHits.set(userId, recentHits);
  next();
};

module.exports = aiRateLimit;
