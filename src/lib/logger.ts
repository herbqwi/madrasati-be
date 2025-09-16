import pino, { type LoggerOptions } from 'pino';

const isProduction = process.env.NODE_ENV === 'production';

const baseOptions: LoggerOptions = {
  name: 'madrasati-be',
  level: isProduction ? 'info' : 'debug'
};

export const logger = pino(
  isProduction
    ? baseOptions
    : {
        ...baseOptions,
        transport: {
          target: 'pino-pretty',
          options: { colorize: true, translateTime: 'SYS:standard' }
        }
      }
);


