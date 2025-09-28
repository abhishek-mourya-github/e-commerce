const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  logger.error(err.stack);

  // Header content issue (common in proxy errors)
  if (err.message.includes('header content')) {
    logger.warn("Invalid header content");
    return res.status(400).json({
      success: false,
      message: 'Invalid header content',
      details: err.message,
    });
  }

  // JWT related errors
  if (err.name === 'JsonWebTokenError') {
    logger.warn("Invalid token");
    return res.status(401).json({
      success: false,
      message: 'Invalid token',
    });
  }

  if (err.name === 'TokenExpiredError') {
    logger.warn("Token expired");
    return res.status(401).json({
      success: false,
      message: 'Token expired',
    });
  }

  // Proxy server errors (like ECONNREFUSED)
  if (err.code === 'ECONNREFUSED' || err.code === 'ECONNRESET' || err.message?.includes('connect ECONNREFUSED')) {
    logger.warn("Service unavailable. Failed to connect to a microservice.");
    return res.status(503).json({
      success: false,
      message: 'Service unavailable. Failed to connect to a microservice.',
    });
  }

  // Timeout errors (e.g. service didn't respond)
  if (err.code === 'ETIMEDOUT') {
    logger.warn("Request timed out. Try again later.");
    return res.status(504).json({
      success: false,
      message: 'Request timed out. Try again later.',
    });
  }

  // Fallback
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error',
  });
};

module.exports = errorHandler;