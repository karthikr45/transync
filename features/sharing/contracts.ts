import { z } from "zod";

export const recipientTypeSchema = z.union([
  z.literal("home_care_provider"),
  z.literal("authorized_monitor"),
]);
export type RecipientType = z.infer<typeof recipientTypeSchema>;

export const shareStatusSchema = z.union([
  z.literal("pending"),
  z.literal("accepted"),
  z.literal("declined"),
  z.literal("revoked"),
]);
export type ShareStatus = z.infer<typeof shareStatusSchema>;

export const shareRecipientSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: recipientTypeSchema,
  email: z.string(),
});
export type ShareRecipient = z.infer<typeof shareRecipientSchema>;

export const shareRecipientsResponseSchema = z.object({
  recipients: z.array(shareRecipientSchema),
});
export type ShareRecipientsResponse = z.infer<typeof shareRecipientsResponseSchema>;

export const createShareDtoSchema = z.object({ recipientId: z.string(), validTill: z.string() });
export type CreateShareDto = z.infer<typeof createShareDtoSchema>;

export const shareSchema = z.object({
  id: z.string(),
  recipientId: z.string(),
  recipientName: z.string(),
  recipientType: recipientTypeSchema,
  status: shareStatusSchema,
  validTill: z.string(),
  grantedAt: z.string(),
});
export type Share = z.infer<typeof shareSchema>;

export const mySharesResponseSchema = z.object({ shares: z.array(shareSchema) });
export type MySharesResponse = z.infer<typeof mySharesResponseSchema>;

export const incomingShareSchema = z.object({
  id: z.string(),
  patientName: z.string(),
  patientEmailHashed: z.string(),
  devices: z.array(z.string()),
  status: shareStatusSchema,
  validTill: z.string(),
  requestedAt: z.string().optional(),
  grantedAt: z.string().optional(),
});
export type IncomingShare = z.infer<typeof incomingShareSchema>;

export const incomingSharesResponseSchema = z.object({
  pending: z.array(incomingShareSchema),
  shares: z.array(incomingShareSchema),
});
export type IncomingSharesResponse = z.infer<typeof incomingSharesResponseSchema>;

export const sharedReportDtoSchema = z.object({
  deviceId: z.string(),
  ComplianceStartDate: z.string().optional(),
  ComplianceEndDate: z.string().optional(),
  timeZoneName: z.string().optional(),
});
export type SharedReportDto = z.infer<typeof sharedReportDtoSchema>;
