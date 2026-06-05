const logger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  const method = req.method;
  const path = req.path;
  const ip = req.ip;
  
  console.log(`[${timestamp}] ${method} ${path} - IP: ${ip}`);
  
  // Capture response status
  res.on('finish', () => {
    console.log(`[${timestamp}] Response: ${res.statusCode}`);
  });
  
  next();
};

module.exports = logger;
