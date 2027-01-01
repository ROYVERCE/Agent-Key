import type { IncomingMessage, ServerResponse } from "node:http";
import { handle } from "@hono/node-server/vercel";

type Fetchable = Parameters<typeof handle>[0];
type VercelRequest = IncomingMessage & { body?: unknown; rawBody?: Buffer };

/**
 * Vercel's Node helpers read the request stream before the function runs and expose
 * the result as `req.body`. Hono's adapter would then wait on a stream that has
 * nothing left, so hand the body back to it as `rawBody`.
 */
function restoreBody(req: VercelRequest) {
  // No `body` property means the helpers are off and the stream is still unread.
  if (req.rawBody || !("body" in req)) return;
  let body: unknown;
  try {
    body = req.body; // lazy getter, throws on malformed JSON
  } catch {
    body = undefined; // the route then answers with its own 400
  }
  req.rawBody = Buffer.isBuffer(body)
    ? body
    : Buffer.from(body === undefined ? "" : typeof body === "string" ? body : JSON.stringify(body));
}

export function vercelHandler(app: Fetchable) {
  const listener = handle(app);
  return (req: IncomingMessage, res: ServerResponse) => {
    restoreBody(req as VercelRequest);
    return listener(req, res);
  };
}
