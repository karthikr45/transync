import { nameForCode } from "@/lib/countries";
import {
  hcpUserSchema,
  type HcpUser,
  type HcpUserRole,
  type HcpUserStatus,
  type HcpUsersListEnvelope,
  type HcpDeviceAssignee,
  type HcpDevice,
  type HcpDeviceStatus,
  type CreateHcpUserDto,
  type UpdateHcpUserDto,
} from "@/features/provider/settings/users/contracts";

export const ROLE_LABEL: Record<HcpUserRole, string> = {
  institution: "Institution",
  clinician: "Clinician",
};

export const STATUS_LABEL: Record<HcpUserStatus, string> = {
  approved: "Active",
  invited: "Invited",
  suspended: "Suspended",
};

export const STATUS_BADGE: Record<HcpUserStatus, string> = {
  approved: "badge-green",
  invited: "badge-amber",
  suspended: "badge-red",
};

export const DEVICE_STATUS_LABEL: Record<HcpDeviceStatus, string> = {
  active: "Active",
  unassigned: "Unassigned",
};

export const DEVICE_STATUS_BADGE: Record<HcpDeviceStatus, string> = {
  active: "badge-green",
  unassigned: "badge-slate",
};

export type Form = {
  role: HcpUserRole;
  firstName: string;
  lastName: string;
  email: string;
  confirmEmail: string;
  userName: string;
  password: string;
  confirmPassword: string;
  phone: string;
  timeZone: string;
  companyName: string;
  accountNumber: string;
  address1: string;
  address2: string;
  city: string;
  country: string;
  countryCode: string;
  stateProvince: string;
  postalCode: string;
  title: string;
  uniqueIdentifier: string;
  institutionName: string;
  licenseId: string;
  jobTitle: string;
  location: string;
  language: string;
};

export const blank: Form = {
  role: "institution",
  firstName: "",
  lastName: "",
  email: "",
  confirmEmail: "",
  userName: "",
  password: "",
  confirmPassword: "",
  phone: "",
  timeZone: "",
  companyName: "",
  accountNumber: "",
  address1: "",
  address2: "",
  city: "",
  country: nameForCode("US"),
  countryCode: "US",
  stateProvince: "",
  postalCode: "",
  title: "",
  uniqueIdentifier: "",
  institutionName: "",
  licenseId: "",
  jobTitle: "",
  location: "",
  language: "",
};

export function formFromUser(user: HcpUser): Form {
  return {
    ...blank,
    role: user.role,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    confirmEmail: user.email,
    userName: user.userName ?? "",
    phone: user.phone ?? "",
    timeZone: user.timeZone ?? "",
    companyName: user.companyName ?? "",
    accountNumber: user.accountNumber ?? "",
    address1: user.address1 ?? "",
    address2: user.address2 ?? "",
    city: user.city ?? "",
    country: user.country ?? blank.country,
    countryCode: blank.countryCode,
    stateProvince: user.stateProvince ?? "",
    postalCode: user.postalCode ?? "",
    title: user.title ?? "",
    uniqueIdentifier: user.uniqueIdentifier ?? "",
    institutionName: user.institutionName ?? "",
    licenseId: user.licenseId ?? "",
    jobTitle: user.jobTitle ?? "",
    location: user.location ?? "",
    language: user.language ?? "",
  };
}

/** Institution requires the full HCP-registration field set; clinician only needs a licence ID. */
export function createDtoFromForm(form: Form): CreateHcpUserDto {
  const base: CreateHcpUserDto = {
    role: form.role,
    firstName: form.firstName,
    lastName: form.lastName,
    email: form.email,
  };
  if (form.role === "institution") {
    return {
      ...base,
      confirmEmail: form.confirmEmail,
      userName: form.userName,
      password: form.password,
      confirmPassword: form.confirmPassword,
      phone: form.phone,
      timeZone: form.timeZone,
      companyName: form.companyName,
      accountNumber: form.accountNumber,
      address1: form.address1,
      address2: form.address2 || undefined,
      city: form.city,
      country: form.country,
      stateProvince: form.stateProvince,
      postalCode: form.postalCode,
      title: form.title || undefined,
      uniqueIdentifier: form.uniqueIdentifier || undefined,
      institutionName: form.institutionName || undefined,
    };
  }
  return {
    ...base,
    licenseId: form.licenseId,
    jobTitle: form.jobTitle || undefined,
    phone: form.phone || undefined,
    location: form.location || undefined,
    language: form.language || undefined,
    password: form.password || undefined,
  };
}

/** Partial update: only the fields the role still needs, plus anything the user changed. */
export function updateDtoFromForm(form: Form, original: HcpUser): UpdateHcpUserDto {
  const dto: UpdateHcpUserDto = { role: form.role };
  if (form.firstName !== original.firstName) dto.firstName = form.firstName;
  if (form.lastName !== original.lastName) dto.lastName = form.lastName;
  if (form.phone !== (original.phone ?? "")) dto.phone = form.phone || undefined;
  if (form.password) dto.password = form.password;
  if (form.role === "institution") {
    dto.title = form.title || undefined;
    dto.timeZone = form.timeZone;
    dto.companyName = form.companyName;
    dto.accountNumber = form.accountNumber;
    dto.address1 = form.address1;
    dto.address2 = form.address2 || undefined;
    dto.city = form.city;
    dto.country = form.country;
    dto.stateProvince = form.stateProvince;
    dto.postalCode = form.postalCode;
    dto.uniqueIdentifier = form.uniqueIdentifier || undefined;
    dto.institutionName = form.institutionName || undefined;
  } else {
    dto.licenseId = form.licenseId;
    dto.jobTitle = form.jobTitle || undefined;
    dto.location = form.location || undefined;
    dto.language = form.language || undefined;
  }
  return dto;
}

/**
 * Validates each user individually so a record still on a pre-migration role
 * (hcp_admin, clinical_user, read_only_support) is skipped rather than failing
 * the whole list — the caller surfaces `skipped` to tell the organisation those
 * accounts need migrating on the backend.
 */
export function parseHcpUsersList(envelope: HcpUsersListEnvelope): {
  total: number;
  users: HcpUser[];
  skipped: number;
} {
  const users: HcpUser[] = [];
  for (const raw of envelope.users) {
    const parsed = hcpUserSchema.safeParse(raw);
    if (parsed.success) users.push(parsed.data);
  }
  return { total: envelope.total, users, skipped: envelope.users.length - users.length };
}

/**
 * The institution's own name (e.g. "Sakura Respiratory Clinic") for an
 * institution assignee, falling back to their account name if none is on
 * file. Clinicians have no institution link in this data model, so they're
 * shown by their own name.
 */
export function assigneeLabel(users: HcpUser[], assignee: HcpDeviceAssignee): string {
  if (assignee.role !== "institution") return assignee.name;
  const user = users.find((u) => u.id === assignee.id);
  return user?.institutionName || user?.companyName || assignee.name;
}

export type DeviceView = "grouped" | "flat";

export const DEVICES_PAGE_SIZE = 8;

export type DeviceGroup = { key: string; devices: HcpDevice[] };

/**
 * Buckets claimed devices by whoever holds them (an institute name, or a
 * clinician's own name — they have no institute link). A device shared
 * across several assignees appears once per distinct label; devices held
 * by nobody go in a trailing "Unassigned" bucket. Sorted largest group
 * first, Unassigned always last.
 */
export function groupDevicesByAssignee(devices: HcpDevice[], users: HcpUser[]): DeviceGroup[] {
  const groups = new Map<string, HcpDevice[]>();
  for (const d of devices) {
    const labels = d.assignedTo.length
      ? new Set(d.assignedTo.map((a) => assigneeLabel(users, a)))
      : new Set(["Unassigned"]);
    for (const label of labels) {
      if (!groups.has(label)) groups.set(label, []);
      groups.get(label)!.push(d);
    }
  }
  const entries = [...groups.entries()].map(([key, devs]) => ({ key, devices: devs }));
  entries.sort((a, b) => {
    if (a.key === "Unassigned") return 1;
    if (b.key === "Unassigned") return -1;
    return b.devices.length - a.devices.length;
  });
  return entries;
}

/** Matches a search term against device id, model and whoever holds it. */
export function filterDevices(devices: HcpDevice[], users: HcpUser[], query: string): HcpDevice[] {
  const q = query.trim().toLowerCase();
  if (!q) return devices;
  return devices.filter((d) => {
    if (d.deviceId.toLowerCase().includes(q)) return true;
    if ((d.model ?? "").toLowerCase().includes(q)) return true;
    if (d.assignedTo.length === 0) return "unassigned".includes(q);
    return d.assignedTo.some((a) => assigneeLabel(users, a).toLowerCase().includes(q));
  });
}

/** Trims, de-duplicates and bounds a pasted/typed list of device IDs. */
export function parseDeviceIds(input: string): { deviceIds: string[]; duplicates: number } {
  const entries = input
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (!entries.length) throw new Error("Enter at least one device ID.");
  if (entries.length > 200) throw new Error("Enter no more than 200 device IDs at a time.");
  const deviceIds = [...new Set(entries)];
  return { deviceIds, duplicates: entries.length - deviceIds.length };
}
