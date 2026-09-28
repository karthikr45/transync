import { request } from "@/lib/http/validated-request";
import { accountUserSchema } from "@/features/identity/contracts";
export const approvalsApi = {
  listPending: () => request(accountUserSchema.array(), "/home-care/pending"),
  approve: (id: string) =>
    request(accountUserSchema, `/home-care/approve/${encodeURIComponent(id)}`, { method: "POST" }),
  reject: (id: string, reason?: string) =>
    request(accountUserSchema, `/home-care/reject/${encodeURIComponent(id)}`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    }),
};
