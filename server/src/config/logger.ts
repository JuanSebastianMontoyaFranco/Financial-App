type LogMeta = Record<string, unknown> | undefined;

type LogMethod = (message: string, meta?: LogMeta) => void;

const format = (level: string, message: string, meta?: LogMeta) => {
  const base = `[${new Date().toISOString()}] [${level.toUpperCase()}] ${message}`;
  if (!meta || Object.keys(meta).length === 0) {
    return base;
  }
  return `${base} ${JSON.stringify(meta)}`;
};

const log: LogMethod = (message, meta) => console.log(format('info', message, meta));
const warn: LogMethod = (message, meta) => console.warn(format('warn', message, meta));
const error: LogMethod = (message, meta) => console.error(format('error', message, meta));

export default { log, warn, error };
