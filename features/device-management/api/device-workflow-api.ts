import { decodeResponse } from "@/lib/http/validated-request";
import type { WorkflowRecord } from "../domain/types";

import { z } from "zod";
import { apiFetch, qs } from "@/lib/http/client";
import { ApiError } from "@/lib/http/errors";
import {
  contextSchema,
  areaRowSchemas,
  pageSchema,
  choiceSchema,
  claimCheckSchema,
  mutationResultSchema,
} from "../domain/schemas";
import type { WorkflowArea } from "../domain/types";
const ROOT = "/home-care/device-management";
function decode<T>(schema: z.ZodType<T>, input: unknown): T {
  return decodeResponse(
    schema,
    input,
    "The server returned an invalid device-management response. Please contact support.",
  );
}
export const deviceWorkflowApi = {
  context: async (signal?: AbortSignal) =>
    decode(contextSchema, await apiFetch(`${ROOT}/context`, { signal })),
  list: async (
    area: WorkflowArea,
    params: { page: number; limit: number; search?: string; status?: string },
    signal?: AbortSignal,
  ) => {
    const result = decode(
      pageSchema(areaRowSchemas[area] as z.ZodType<WorkflowRecord>),
      await apiFetch(`${ROOT}/${area}${qs(params)}`, { signal }),
    );
    if (
      result.page !== params.page ||
      result.limit !== params.limit ||
      new Set(result.items.map((item) => item.id)).size !== result.items.length
    )
      throw new ApiError("The server returned inconsistent pagination.", 502);
    return result;
  },
  choices: async (kind: "organizations" | "patients", search: string, signal?: AbortSignal) =>
    decode(
      pageSchema(choiceSchema),
      await apiFetch(`${ROOT}/${kind}${qs({ search, page: 1, limit: 25 })}`, { signal }),
    ),
  check: async (serials: string[], signal?: AbortSignal) => {
    const result = decode(
      claimCheckSchema,
      await apiFetch(`${ROOT}/claim-checks`, {
        method: "POST",
        body: JSON.stringify({ serials }),
        signal,
      }),
    );
    const returned = new Set(result.results.map((item) => item.serial));
    if (
      Date.parse(result.expiresAt) <= Date.now() ||
      returned.size !== serials.length ||
      result.results.length !== serials.length ||
      serials.some((serial) => !returned.has(serial))
    )
      throw new ApiError(
        "The server did not return a valid result for every serial. Please verify again.",
        502,
      );
    return result;
  },
  mutate: async (path: string, payload: Record<string, unknown>, idempotencyKey: string) => {
    const result = decode(
      mutationResultSchema,
      await apiFetch(`${ROOT}/${path}`, {
        method: "POST",
        headers: { "Idempotency-Key": idempotencyKey },
        body: JSON.stringify(payload),
      }),
    );
    if (path === "claims") {
      const serials = payload.serials as string[];
      const returned = new Set(result.results?.map((item) => item.serial));
      if (
        !result.results ||
        result.results.length !== serials.length ||
        returned.size !== serials.length ||
        serials.some((serial) => !returned.has(serial))
      )
        throw new ApiError(
          "The server did not confirm every claim. Check your inventory before retrying.",
          502,
        );
    }
    return result;
  },
};
