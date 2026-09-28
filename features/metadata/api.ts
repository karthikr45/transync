import { request } from "@/lib/http/validated-request";
import { metadataDocumentSchema } from "@/features/metadata/contracts";
export const publicMetadataApi = {
  getMetadata: () =>
    request(metadataDocumentSchema, "/metadata", { _skipAuth: true, _skipAuthRedirect: true }),
};
