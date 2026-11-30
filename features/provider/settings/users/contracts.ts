import { z } from "zod";

// Institutions and clinicians the calling HCP/monitor organisation has created
// under itself (POST/GET/PATCH/DELETE /home-care/hcp/users). A distinct shape
// from the organisation's own login account (features/identity/contracts):
// these records use "id" rather than "_id" and add a precomputed "name".
export const hcpUserRoleSchema = z.union([z.literal("institution"), z.literal("clinician")]);
export type HcpUserRole = z.infer<typeof hcpUserRoleSchema>;

export const hcpUserStatusSchema = z.union([
  z.literal("approved"),
  z.literal("invited"),
  z.literal("suspended"),
]);
export type HcpUserStatus = z.infer<typeof hcpUserStatusSchema>;

export const hcpUserSchema = z.object({
  id: z.string().min(1),
  firstName: z.string(),
  lastName: z.string(),
  name: z.string(),
  email: z.string(),
  userName: z.string().nullable().optional(),
  role: hcpUserRoleSchema,
  status: hcpUserStatusSchema,
  assignedDeviceIds: z.array(z.string()),
  title: z.string().nullable().optional(),
  timeZone: z.string().nullable().optional(),
  companyName: z.string().nullable().optional(),
  accountNumber: z.string().nullable().optional(),
  address1: z.string().nullable().optional(),
  address2: z.string().nullable().optional(),
  city: z.string().nullable().optional(),
  country: z.string().nullable().optional(),
  stateProvince: z.string().nullable().optional(),
  postalCode: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  uniqueIdentifier: z.string().nullable().optional(),
  institutionName: z.string().nullable().optional(),
  jobTitle: z.string().nullable().optional(),
  licenseId: z.string().nullable().optional(),
  location: z.string().nullable().optional(),
  language: z.string().nullable().optional(),
  createdBy: z.string().nullable().optional(),
  createdAt: z.string().nullable().optional(),
  lastActiveAt: z.string().nullable().optional(),
});
export type HcpUser = z.infer<typeof hcpUserSchema>;

export const hcpUsersListResultSchema = z.object({
  total: z.number().finite(),
  users: z.array(hcpUserSchema),
});
export type HcpUsersListResult = z.infer<typeof hcpUsersListResultSchema>;

// The backend's pre-migration roles (hcp_admin, clinical_user, read_only_support — see
// the API reference's "Known issues") can still appear on records an org created before
// the institution/clinician release. hcpUserSchema rejects those; parse the envelope
// shape only here, and validate each user individually (see model.ts#parseHcpUsersList)
// so one un-migrated record doesn't blank the whole list.
export const hcpUsersListEnvelopeSchema = z.object({
  total: z.number().finite(),
  users: z.array(z.unknown()),
});
export type HcpUsersListEnvelope = z.infer<typeof hcpUsersListEnvelopeSchema>;

export const removeHcpUserResultSchema = z.object({
  id: z.string(),
  deleted: z.boolean(),
});
export type RemoveHcpUserResult = z.infer<typeof removeHcpUserResultSchema>;

// Request bodies. The backend's required-field set depends on role; the
// create/edit form enforces that, the schema only shapes what we send.
export const createHcpUserDtoSchema = z.object({
  role: hcpUserRoleSchema,
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
  confirmEmail: z.string().optional(),
  userName: z.string().optional(),
  password: z.string().optional(),
  confirmPassword: z.string().optional(),
  phone: z.string().optional(),
  timeZone: z.string().optional(),
  companyName: z.string().optional(),
  accountNumber: z.string().optional(),
  address1: z.string().optional(),
  address2: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  stateProvince: z.string().optional(),
  postalCode: z.string().optional(),
  title: z.string().optional(),
  uniqueIdentifier: z.string().optional(),
  institutionName: z.string().optional(),
  licenseId: z.string().optional(),
  jobTitle: z.string().optional(),
  location: z.string().optional(),
  language: z.string().optional(),
});
export type CreateHcpUserDto = z.infer<typeof createHcpUserDtoSchema>;

export const updateHcpUserDtoSchema = createHcpUserDtoSchema
  .omit({ email: true, confirmEmail: true })
  .extend({ status: hcpUserStatusSchema.optional() })
  .partial();
export type UpdateHcpUserDto = z.infer<typeof updateHcpUserDtoSchema>;

// Devices the organisation has claimed (POST /home-care/devices/upload), with who
// each is assigned to today — the pick list for assigning to a user (section 11).
export const hcpDeviceAssigneeSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: hcpUserRoleSchema,
});
export type HcpDeviceAssignee = z.infer<typeof hcpDeviceAssigneeSchema>;

export const hcpDeviceStatusSchema = z.union([z.literal("active"), z.literal("unassigned")]);
export type HcpDeviceStatus = z.infer<typeof hcpDeviceStatusSchema>;

export const hcpDeviceSchema = z.object({
  deviceId: z.string(),
  model: z.string().nullable(),
  firmware: z.string().nullable(),
  endUserName: z.string().nullable(),
  firstSyncDate: z.string().nullable(),
  claimedAt: z.string(),
  status: hcpDeviceStatusSchema,
  assignedTo: z.array(hcpDeviceAssigneeSchema),
});
export type HcpDevice = z.infer<typeof hcpDeviceSchema>;

export const hcpDevicesListResultSchema = z.object({
  total: z.number().finite(),
  devices: z.array(hcpDeviceSchema),
});
export type HcpDevicesListResult = z.infer<typeof hcpDevicesListResultSchema>;

export const deviceIdsDtoSchema = z.object({ deviceIds: z.array(z.string().min(1)).min(1) });
export type DeviceIdsDto = z.infer<typeof deviceIdsDtoSchema>;

// Assigning a device another user already holds is refused (409 DEVICE_ALREADY_ASSIGNED)
// unless the organisation confirms sharing it — resend the same request with allowShared.
export const assignDeviceIdsDtoSchema = deviceIdsDtoSchema.extend({
  allowShared: z.boolean().optional(),
});
export type AssignDeviceIdsDto = z.infer<typeof assignDeviceIdsDtoSchema>;

export const deviceAssignmentConflictSchema = z.object({
  deviceId: z.string(),
  assignedTo: z.array(hcpDeviceAssigneeSchema),
});
export type DeviceAssignmentConflict = z.infer<typeof deviceAssignmentConflictSchema>;

export const deviceAssignmentConflictsResultSchema = z.object({
  conflicts: z.array(deviceAssignmentConflictSchema),
});
export type DeviceAssignmentConflictsResult = z.infer<
  typeof deviceAssignmentConflictsResultSchema
>;

export const uploadDeviceIdsResultSchema = z.object({
  received: z.number().finite(),
  inserted: z.number().finite(),
  skipped: z.number().finite(),
  invalid: z.number().finite(),
  deviceIds: z.array(z.string()),
});
export type UploadDeviceIdsResult = z.infer<typeof uploadDeviceIdsResultSchema>;
