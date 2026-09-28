import { request } from "@/lib/http/validated-request";
import { qs } from "@/lib/http/query";
import { adminPatientsResultSchema } from "@/features/admin/patients/contracts";
import type { AdminPatientsQuery } from "@/features/admin/patients/contracts";
export const adminPatientsApi = {
  adminPatients: (query: AdminPatientsQuery = {}) =>
    request(adminPatientsResultSchema, `/home-care/admin/patients${qs(query)}`),
};
