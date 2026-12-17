import type { IncomingMessage, ServerResponse } from 'node:http';
export function createApiProxy(
  origin: string,
  log?: Pick<Console, 'warn'>,
): (req: IncomingMessage, res: ServerResponse) => Promise<void>;
