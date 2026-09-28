import { z } from "zod";

export const worklistCategorySchema = z.union([
  z.literal("non_compliant"),
  z.literal("at_risk"),
  z.literal("missed_sync"),
  z.literal("awaiting_consent"),
]);
export type WorklistCategory = z.infer<typeof worklistCategorySchema>;

export const worklistActionSchema = z.union([
  z.literal("call"),
  z.literal("review"),
  z.literal("contact"),
  z.literal("resend"),
]);
export type WorklistAction = z.infer<typeof worklistActionSchema>;

export const worklistItemSchema = z.object({
  category: worklistCategorySchema,
  patientName: z.string(),
  detail: z.string(),
  suggestedAction: worklistActionSchema,
});
export type WorklistItem = z.infer<typeof worklistItemSchema>;

export const providerWorklistResultSchema = z.object({
  total: z.number().finite(),
  open: z.number().finite(),
  limit: z.number().finite(),
  offset: z.number().finite(),
  summary: z.partialRecord(worklistCategorySchema, z.number().finite()),
  items: z.array(worklistItemSchema),
});
export type ProviderWorklistResult = z.infer<typeof providerWorklistResultSchema>;

export const providerWorklistQuerySchema = z.object({
  limit: z.number().finite().optional(),
  offset: z.number().finite().optional(),
});
export type ProviderWorklistQuery = z.infer<typeof providerWorklistQuerySchema>;
