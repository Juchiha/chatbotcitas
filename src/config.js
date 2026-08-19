const path = require('path');
require('dotenv').config();

const root = process.cwd();

const resolve = (p) => (path.isAbsolute(p) ? p : path.resolve(root, p));

const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  databasePath: resolve(process.env.DATABASE_PATH || './data/bot.sqlite'),
  authDir: resolve(process.env.AUTH_DIR || './data/auth'),
  uploadDir: resolve(process.env.UPLOAD_DIR || './data/uploads'),
  publicBaseUrl: (process.env.PUBLIC_BASE_URL || '').replace(/\/+$/, ''),
  appointmentApiUrl: process.env.APPOINTMENT_API_URL || '',
  appointmentApiKey: process.env.APPOINTMENT_API_KEY || '',
  authorizedConfirmationNumbers: (process.env.AUTHORIZED_CONFIRMATION_NUMBERS || '')
    .split(',')
    .map((n) => n.trim())
    .filter(Boolean),
  confirmApiKey: process.env.CONFIRM_API_KEY || '',
  defaultIdSede: parseInt(process.env.DEFAULT_ID_SEDE || '1', 10),
  logLevel: process.env.LOG_LEVEL || 'info',
  messageDelayMs: parseInt(process.env.MESSAGE_DELAY_MS || '2000', 10),
  messageDelayJitterMs: parseInt(process.env.MESSAGE_DELAY_JITTER_MS || '1000', 10),
};

module.exports = config;
