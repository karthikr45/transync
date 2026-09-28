import { request } from "@/lib/http/validated-request";
import { qs } from "@/lib/http/query";
import { providerReportsResultSchema } from "@/features/provider/reports/contracts";
import type { ProviderReportsQuery } from "@/features/provider/reports/contracts";
export const providerReportsApi = {
  providerReports: (query: ProviderReportsQuery = {}) =>
    request(providerReportsResultSchema, `/home-care/provider/reports${qs(query)}`),
};
