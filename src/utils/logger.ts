import winston from 'winston';

const { combine, timestamp, json, simple, colorize } = winston.format;

/**
 * Create a Winston logger instance
 */
function createLogger() {
  const logLevel = process.env.LEGACY_GENIE_LOG_LEVEL || 'info';
  const logFormat = process.env.LEGACY_GENIE_LOG_FORMAT || 'json';

  const formats = [timestamp({ format: 'ISO' })];

  if (logFormat === 'json') {
    formats.push(json());
  } else {
    formats.push(colorize(), simple());
  }

  return winston.createLogger({
    level: logLevel,
    format: combine(...formats),
    transports: [
      new winston.transports.Console({
        stderrLevels: ['error', 'warn', 'info', 'debug'],
      }),
    ],
  });
}

export const logger = createLogger();
