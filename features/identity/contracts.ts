import { z } from "zod";

export const userTypeSchema = z.union([
  z.literal("home_care_provider"),
  z.literal("authorized_monitor"),
]);
export type UserType = z.infer<typeof userTypeSchema>;

export const accountRoleSchema = z.union([
  z.literal("user"),
  z.literal("super_admin"),
  z.literal("institution"),
  z.literal("clinician"),
]);
export type AccountRole = z.infer<typeof accountRoleSchema>;

export const accountStatusSchema = z.union([
  z.literal("pending"),
  z.literal("approved"),
  z.literal("rejected"),
  z.literal("invited"),
  z.literal("suspended"),
]);
export type AccountStatus = z.infer<typeof accountStatusSchema>;

export const registerDtoSchema = z.object({
  userType: userTypeSchema,
  firstName: z.string(),
  lastName: z.string(),
  title: z.string().optional(),
  userName: z.string(),
  email: z.string(),
  confirmEmail: z.string(),
  timeZone: z.string(),
  address1: z.string(),
  address2: z.string().optional(),
  city: z.string(),
  country: z.string(),
  stateProvince: z.string(),
  postalCode: z.string(),
  phone: z.string(),
  companyName: z.string().optional(),
  accountNumber: z.string().optional(),
  uniqueIdentifier: z.string().optional(),
  institutionName: z.string().optional(),
  password: z.string(),
  confirmPassword: z.string(),
});
export type RegisterDto = z.infer<typeof registerDtoSchema>;

export const accountUserSchema = z.object({
  _id: z.string().min(1),
  // Only set on HCP/monitor organisation accounts (role "user"); institutions and
  // clinicians have no userType of their own — see role and parentHomeCareUserId.
  userType: userTypeSchema.optional(),
  role: accountRoleSchema,
  status: accountStatusSchema,
  email: z.string(),
  userName: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  title: z.string().optional(),
  timeZone: z.string().optional(),
  companyName: z.string().optional(),
  accountNumber: z.string().optional(),
  uniqueIdentifier: z.string().optional(),
  institutionName: z.string().optional(),
  address1: z.string().optional(),
  address2: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  stateProvince: z.string().optional(),
  postalCode: z.string().optional(),
  phone: z.string().optional(),
  approvedBy: z.string().optional(),
  approvedAt: z.string().optional(),
  rejectedReason: z.string().optional(),
  deleted: z.boolean().optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
  // Institution / clinician accounts (role "institution" | "clinician"): created by, and
  // logging in under, an HCP or monitor organisation's own clientId/clientSecret.
  parentHomeCareUserId: z.string().optional(),
  assignedDeviceIds: z.array(z.string()).optional(),
  createdBy: z.string().optional(),
  licenseId: z.string().nullable().optional(),
  jobTitle: z.string().nullable().optional(),
  location: z.string().nullable().optional(),
  language: z.string().nullable().optional(),
  lastActiveAt: z.string().nullable().optional(),
});
export type AccountUser = z.infer<typeof accountUserSchema>;

export const loginDtoSchema = z.object({ email: z.string(), password: z.string() });
export type LoginDto = z.infer<typeof loginDtoSchema>;

export const loginResultSchema = z.object({
  token: z.string().min(1),
  refreshToken: z.string().min(1),
  user: accountUserSchema,
});
export type LoginResult = z.infer<typeof loginResultSchema>;

export const rejectDtoSchema = z.object({ reason: z.string().optional() });
export type RejectDto = z.infer<typeof rejectDtoSchema>;

export const signUpOtpDtoSchema = z.object({ email: z.string(), name: z.string() });
export type SignUpOtpDto = z.infer<typeof signUpOtpDtoSchema>;

export const validateOtpDtoSchema = z.object({ email: z.string(), otp: z.number().finite() });
export type ValidateOtpDto = z.infer<typeof validateOtpDtoSchema>;

export const createUserDtoSchema = z.object({
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
  password: z.string(),
  dob: z.string(),
  state: z.string(),
  country: z.string(),
  mobile: z.string(),
  cpapUser: z.string(),
  transcendDevice: z.string(),
  occupation: z.string(),
  gender: z.string().optional(),
  city: z.string().optional(),
  pincode: z.number().finite().optional(),
  countryCode: z.string().optional(),
  profileImage: z.string().optional(),
  provider: z.string().optional(),
  providerEmail: z.string().optional(),
  dealerName: z.string().optional(),
  devicePurchased: z.string().optional(),
  timeZone: z.string().optional(),
  deviceId: z.string().optional(),
  eventCount: z.number().finite().optional(),
  isFirmwareUpdate: z.boolean().optional(),
});
export type CreateUserDto = z.infer<typeof createUserDtoSchema>;

export const endUserLoginDtoSchema = z.object({ email: z.string(), password: z.string() });
export type EndUserLoginDto = z.infer<typeof endUserLoginDtoSchema>;

export const endUserSchema = z.object({
  _id: z.string().min(1),
  email: z.string(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  dob: z.string().optional(),
  gender: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  mobile: z.string().optional(),
  cpapUser: z.string().optional(),
  transcendDevice: z.string().optional(),
  deviceId: z.string().optional(),
  timeZone: z.string().optional(),
  occupation: z.string().optional(),
  provider: z.string().optional(),
  providerEmail: z.string().optional(),
  token: z.string().min(1),
  refreshToken: z.string().min(1),
  lastEvent: z.string().optional(),
  lastSyncDate: z.string().optional(),
  lastSettingSyncDate: z.string().optional(),
  pPolicy: z.boolean().optional(),
});
export type EndUser = z.infer<typeof endUserSchema>;

export const deleteAccountDtoSchema = z.object({ email: z.string(), deviceId: z.string() });
export type DeleteAccountDto = z.infer<typeof deleteAccountDtoSchema>;

export const deleteAccountResultSchema = z.object({
  email: z.string(),
  deviceId: z.string(),
  AccountDeletionRequestDate: z.string(),
});
export type DeleteAccountResult = z.infer<typeof deleteAccountResultSchema>;

// Profile reads do not return credentials. Authentication responses do.
export const endUserProfileSchema = endUserSchema.omit({ token: true, refreshToken: true });
export type EndUserProfile = z.infer<typeof endUserProfileSchema>;
