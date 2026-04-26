import * as functionsLogger from 'firebase-functions/logger';

export interface Logger {
  debug(message: string, meta?: Record<string, unknown>): void;
  info(message: string, meta?: Record<string, unknown>): void;
  warn(message: string, meta?: Record<string, unknown>): void;
  error(message: string, meta?: Record<string, unknown>): void;
}

export const logger: Logger = {
  debug: (message, meta) => functionsLogger.debug(message, meta ?? {}),
  info: (message, meta) => functionsLogger.info(message, meta ?? {}),
  warn: (message, meta) => functionsLogger.warn(message, meta ?? {}),
  error: (message, meta) => functionsLogger.error(message, meta ?? {}),
};
