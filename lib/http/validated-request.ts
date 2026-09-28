import type { z } from "zod";
import { apiFetch, type FetchOptions } from "./client";
import { ApiError } from "./errors";

/** Validate at the network boundary. Never expose response payloads in errors. */
export function decodeResponse<T>(
  schema: z.ZodType<T>,
  value: unknown,
  message = "The server returned an invalid response. Please contact support.",
): T {
  const parsed = schema.safeParse(value);
  if (!parsed.success) throw new ApiError(message, 502);
  return parsed.data;
}
export async function request<T>(
  schema: z.ZodType<T>,
  path: string,
  options?: FetchOptions,
): Promise<T> {
  return decodeResponse(schema, await apiFetch(path, options));
}
