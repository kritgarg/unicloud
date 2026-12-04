export function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || err.code || 500;
  res.status(status).json({
    error: err.body?.message || err.message || "Internal Server Error",
  });
}
