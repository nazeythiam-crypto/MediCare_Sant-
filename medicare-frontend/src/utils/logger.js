/**
 * Client-side logger for MediCare Santé Frontend
 * Logs are sent to browser console in development,
 * silently suppressed in production to prevent leaking sensitive data
 */

const isDevelopment = import.meta.env.MODE === 'development';

const levels = {
  error: 'ERROR',
  warn: 'WARN',
  info: 'INFO',
  debug: 'DEBUG',
};

const log = (level, ...args) => {
  if (!isDevelopment) return; // Silent in production
  
  const timestamp = new Date().toISOString();
  const prefix = `[${timestamp}] [${levels[level]}]`;
  
  switch (level) {
    case 'error':
      console.error(prefix, ...args);
      break;
    case 'warn':
      console.warn(prefix, ...args);
      break;
    case 'info':
      console.info(prefix, ...args);
      break;
    case 'debug':
      console.debug(prefix, ...args);
      break;
    default:
      console.log(prefix, ...args);
  }
};

export const logger = {
  error: (...args) => log('error', ...args),
  warn: (...args) => log('warn', ...args),
  info: (...args) => log('info', ...args),
  debug: (...args) => log('debug', ...args),
};

export default logger;
