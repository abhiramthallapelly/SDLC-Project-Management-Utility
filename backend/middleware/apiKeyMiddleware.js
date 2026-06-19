const apiKeyMiddleware = (req, res, next) => {
  // Allow CORS preflight requests
  if (req.method === 'OPTIONS') {
    return next();
  }

  const apiKeyHeader = req.headers['x-api-key'];
  const expectedApiKey = process.env.API_KEY || 'sdlc_secure_api_key_2026';

  if (!apiKeyHeader || apiKeyHeader !== expectedApiKey) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: Invalid or missing API Key (x-api-key header required)'
    });
  }

  next();
};

module.exports = apiKeyMiddleware;
