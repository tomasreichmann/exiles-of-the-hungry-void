import type { ZodType } from "zod";
export class HttpError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message); }
}
export const json = (value: unknown, status = 200, headers: Record<string, string> = {}): Response => new Response(JSON.stringify(value), {
  status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers },
});
export const errorResponse = (error: HttpError): Response => json({ error: { code: error.code, message: error.message } }, error.status);
export async function readBounded(body: ReadableStream<Uint8Array> | null, limit: number): Promise<string> {
  if (!body) return "";
  const reader = body.getReader(); const chunks: Uint8Array[] = []; let length = 0;
  try {
    while (true) {
      const chunk = await reader.read(); if (chunk.done) break;
      length += chunk.value.byteLength;
      if (length > limit) { await reader.cancel(); throw new HttpError(413, "body_too_large", "Request body is too large."); }
      chunks.push(chunk.value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(length); let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return new TextDecoder("utf-8", { fatal: true, ignoreBOM: false }).decode(bytes);
}
export function parseInput<T>(schema: ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success) throw new HttpError(400, "invalid_data", result.error.issues.map(i => i.message).join(" "));
  return result.data;
}
export async function readInput<T>(request: Request, schema: ZodType<T>): Promise<T> {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") throw new HttpError(400, "invalid_content_type", "Send application/json.");
  if (Number(request.headers.get("content-length")) > 16 * 1024) throw new HttpError(413, "body_too_large", "Request body is too large.");
  let data: unknown;
  try { data = JSON.parse(await readBounded(request.body, 16 * 1024)); }
  catch (error) { if (error instanceof HttpError) throw error; throw new HttpError(400, "invalid_json", "Invalid JSON body."); }
  return parseInput(schema, data);
}
