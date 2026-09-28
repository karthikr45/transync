import { request } from "@/lib/http/validated-request";
import { qs } from "@/lib/http/query";
import { providerWorklistResultSchema } from "@/features/provider/worklist/contracts";
import type { ProviderWorklistQuery } from "@/features/provider/worklist/contracts";
export const providerWorklistApi = {
  providerWorklist: (query: ProviderWorklistQuery = {}) =>
    request(providerWorklistResultSchema, `/home-care/provider/worklist${qs(query)}`),
};
