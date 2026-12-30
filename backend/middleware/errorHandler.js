function notFoundHandler(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, req, res, next) {
  // Handle malformed JSON request bodies cleanly with 400
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      message: 'Invalid JSON payload.',
    });
  }

  console.error('Server error:', err);
  return res.status(err.statusCode || 500).json({
    message: err.statusCode ? err.message : 'Internal server error.',
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
