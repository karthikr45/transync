import { request } from "@/lib/http/validated-request";
import { qs } from "@/lib/http/query";
import {
  adminClientsResultSchema,
  adminSuspendResultSchema,
  adminReinstateResultSchema,
} from "@/features/admin/organizations/contracts";
import type { AdminClientsQuery, AdminSuspendDto } from "@/features/admin/organizations/contracts";
export const organizationsApi = {
  adminClients: (query: AdminClientsQuery = {}) =>
    request(adminClientsResultSchema, `/home-care/admin/clients${qs(query)}`),
  adminSuspendClient: (id: string, dto: AdminSuspendDto = {}) =>
    request(
      adminSuspendResultSchema,
      `/home-care/admin/clients/${encodeURIComponent(id)}/suspend`,
      {
        method: "POST",
        body: JSON.stringify(dto),
      },
    ),
  adminReinstateClient: (id: string) =>
    request(
      adminReinstateResultSchema,
      `/home-care/admin/clients/${encodeURIComponent(id)}/reinstate`,
      {
        method: "POST",
      },
    ),
};
