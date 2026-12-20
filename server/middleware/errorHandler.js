export function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || 500;
  const isProd = process.env.NODE_ENV === 'production';

  if (status >= 500) {
    console.error('[Server Error]', err);
  }

  res.status(status).json({
    success: false,
    message: status >= 500 && isProd ? 'Internal server error' : err.message || 'Request failed',
    ...(err.errors ? { errors: err.errors } : {}),
  });
}
