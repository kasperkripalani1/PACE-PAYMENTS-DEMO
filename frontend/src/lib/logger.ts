/**
 * Logger utility for consistent logging across the application
 * In production, this can be integrated with services like Sentry, LogRocket, etc.
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: Date;
  data?: any;
  stack?: string;
}

class Logger {
  private isDevelopment: boolean;
  private logs: LogEntry[] = [];
  private maxLogs = 100;

  constructor() {
    this.isDevelopment = import.meta.env.DEV;
  }

  private log(level: LogLevel, message: string, data?: any) {
    const entry: LogEntry = {
      level,
      message,
      timestamp: new Date(),
      data,
    };

    // Store in memory (circular buffer)
    this.logs.push(entry);
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    // In development, log to console
    if (this.isDevelopment) {
      const style = this.getStyle(level);
      const prefix = `[${level.toUpperCase()}]`;

      if (data) {
        console.log(`%c${prefix}`, style, message, data);
      } else {
        console.log(`%c${prefix}`, style, message);
      }
    }

    // In production, send to logging service
    if (!this.isDevelopment && level === 'error') {
      this.sendToLoggingService(entry);
    }
  }

  private getStyle(level: LogLevel): string {
    const styles = {
      debug: 'color: #888; font-weight: normal;',
      info: 'color: #0066cc; font-weight: normal;',
      warn: 'color: #ff9900; font-weight: bold;',
      error: 'color: #cc0000; font-weight: bold;',
    };
    return styles[level];
  }

  private sendToLoggingService(_entry: LogEntry) {
    // TODO: Integrate with error tracking service
    // Example: Sentry.captureMessage(entry.message, { level: entry.level, extra: entry.data });
  }

  debug(message: string, data?: any) {
    this.log('debug', message, data);
  }

  info(message: string, data?: any) {
    this.log('info', message, data);
  }

  warn(message: string, data?: any) {
    this.log('warn', message, data);
  }

  error(message: string, error?: any) {
    const entry: LogEntry = {
      level: 'error',
      message,
      timestamp: new Date(),
      data: error,
      stack: error?.stack,
    };

    this.logs.push(entry);
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    if (this.isDevelopment) {
      console.error(`%c[ERROR]`, 'color: #cc0000; font-weight: bold;', message, error);
    }

    if (!this.isDevelopment) {
      this.sendToLoggingService(entry);
    }
  }

  getLogs(): LogEntry[] {
    return [...this.logs];
  }

  clearLogs() {
    this.logs = [];
  }
}

export const logger = new Logger();
