import { request } from "@/lib/http/validated-request";
import { providerDashboardResultSchema } from "@/features/provider/dashboard/contracts";
export const providerDashboardApi = {
  providerDashboard: () => request(providerDashboardResultSchema, "/home-care/provider/dashboard"),
};
