import { z } from "zod";

export const deviceUploadDtoSchema = z.object({ deviceIds: z.array(z.string()) });
export type DeviceUploadDto = z.infer<typeof deviceUploadDtoSchema>;

export const deviceUploadResultSchema = z.object({
  received: z.number().finite(),
  inserted: z.number().finite(),
  skipped: z.number().finite(),
  invalid: z.number().finite(),
  deviceIds: z.array(z.string()),
});
export type DeviceUploadResult = z.infer<typeof deviceUploadResultSchema>;

export const deviceUsersQuerySchema = z.object({
  ComplianceStartDate: z.string().optional(),
  ComplianceEndDate: z.string().optional(),
  LIMIT: z.number().finite().optional(),
  OFFSET: z.number().finite().optional(),
  timeZoneName: z.string().optional(),
});
export type DeviceUsersQuery = z.infer<typeof deviceUsersQuerySchema>;

export const deviceUserSchema = z.object({
  _id: z.string(),
  emailHashed: z.string(),
  deviceId: z.string(),
  email: z.string().optional(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  dob: z.string().optional(),
  gender: z.string().optional(),
  country: z.string().optional(),
  state: z.string().optional(),
  mobile: z.string().optional(),
  timeZone: z.string().optional(),
  createdAt: z.string().optional(),
  treatmentStartDate: z.union([z.string(), z.null()]).optional(),
  treatmentEndDate: z.union([z.string(), z.null()]).optional(),
  daysUsedOver4Hours: z.number().finite().optional(),
});
export type DeviceUser = z.infer<typeof deviceUserSchema>;

export const deviceUsersResultSchema = z.object({
  total: z.number().finite(),
  limit: z.number().finite(),
  offset: z.number().finite(),
  users: z.array(deviceUserSchema),
});
export type DeviceUsersResult = z.infer<typeof deviceUsersResultSchema>;

export const claimedDeviceStatusSchema = z.union([z.literal("active"), z.literal("unassigned")]);
export type ClaimedDeviceStatus = z.infer<typeof claimedDeviceStatusSchema>;

export const claimedDeviceSchema = z.object({
  deviceId: z.string(),
  model: z.union([z.string(), z.null()]),
  firmware: z.union([z.string(), z.null()]),
  endUserName: z.union([z.string(), z.null()]),
  firstSyncDate: z.union([z.string(), z.null()]),
  claimedAt: z.string(),
  status: claimedDeviceStatusSchema,
});
export type ClaimedDevice = z.infer<typeof claimedDeviceSchema>;

export const claimedDevicesResponseSchema = z.object({
  total: z.number().finite(),
  devices: z.array(claimedDeviceSchema),
});
export type ClaimedDevicesResponse = z.infer<typeof claimedDevicesResponseSchema>;
