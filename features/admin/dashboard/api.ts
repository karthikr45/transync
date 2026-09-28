import { request } from "@/lib/http/validated-request";
import { qs } from "@/lib/http/query";
import {
  marketsResponseSchema,
  adminDashboardResultSchema,
  adminActivityResultSchema,
} from "@/features/admin/dashboard/contracts";
import type { AdminActivityQuery } from "@/features/admin/dashboard/contracts";
export const adminDashboardApi = {
  markets: () => request(marketsResponseSchema, "/home-care/admin/markets"),
  adminDashboard: () => request(adminDashboardResultSchema, "/home-care/admin/dashboard"),
  adminRecentActivity: (query: AdminActivityQuery = {}) =>
    request(adminActivityResultSchema, `/home-care/admin/recent-activity${qs(query)}`),
};
