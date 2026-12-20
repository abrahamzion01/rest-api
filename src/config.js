const fs = require('node:fs');
const path = require('node:path');

// Load variables from a project-root .env file when present.
// process.loadEnvFile is built into Node.js >= 20.12.
const envFile = path.join(__dirname, '..', '.env');

if (fs.existsSync(envFile) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(envFile);
}

const config = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || '*',
};

module.exports = config;
