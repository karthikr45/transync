import { z } from "zod";
import { request } from "@/lib/http/validated-request";
import { qs } from "@/lib/http/query";
import {
  incomingSharesResponseSchema,
  shareRecipientsResponseSchema,
  shareSchema,
  mySharesResponseSchema,
} from "@/features/sharing/contracts";
import { complianceReportResultSchema } from "@/features/reports/contracts";
import type { SharedReportDto, RecipientType, CreateShareDto } from "@/features/sharing/contracts";
export const sharingApi = {
  listIncomingShares: () => request(incomingSharesResponseSchema, "/home-care/shares/incoming"),
  acceptShare: (id: string) =>
    request(
      z.object({ id: z.string().min(1), status: z.string() }),
      `/home-care/shares/${encodeURIComponent(id)}/accept`,
      {
        method: "POST",
      },
    ),
  declineShare: (id: string) =>
    request(
      z.object({ id: z.string().min(1), status: z.string() }),
      `/home-care/shares/${encodeURIComponent(id)}/decline`,
      { method: "POST" },
    ),
  sharedReport: (id: string, dto: SharedReportDto) =>
    request(complianceReportResultSchema, `/home-care/shares/${encodeURIComponent(id)}/report`, {
      method: "POST",
      body: JSON.stringify(dto),
    }),
  listShareRecipients: (type?: RecipientType) =>
    request(shareRecipientsResponseSchema, `/home-care/share-recipients${qs({ type })}`),
  createShare: (dto: CreateShareDto) =>
    request(shareSchema, "/home-care/shares", { method: "POST", body: JSON.stringify(dto) }),
  listMyShares: () => request(mySharesResponseSchema, "/home-care/shares/mine"),
  revokeShare: (id: string) =>
    request(shareSchema, `/home-care/shares/${encodeURIComponent(id)}/revoke`, { method: "POST" }),
};
