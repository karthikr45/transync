import { isValidPhoneNumber } from "react-phone-number-input";
import { validatePassword, validName, validEmail } from "@/lib/validators";
import type { CreateUserDto } from "@/features/identity/contracts";
export type Step = 1 | 2 | 3 | 4 | 5;

export type Form = {
  // Step 1
  countryCode: string; // ISO alpha-2 ("US"). API sends the full name.
  state: string;
  firstName: string;
  lastName: string;
  email: string;
  // Step 2
  dob: string; // yyyy-MM-dd (input + API)
  occupation: string;
  cpapUser: string;
  transcendUsage: string;
  devicePurchased: string;
  // Step 3
  provider: string;
  providerEmail: string;
  mobile: string; // E.164 ("+14155551234")
  password: string;
  confirmPassword: string;
  consentTerms: boolean;
  consentMarketing: boolean;
};

export const blank: Form = {
  countryCode: "US",
  state: "",
  firstName: "",
  lastName: "",
  email: "",
  dob: "",
  occupation: "",
  cpapUser: "",
  transcendUsage: "",
  devicePurchased: "",
  provider: "",
  providerEmail: "",
  mobile: "",
  password: "",
  confirmPassword: "",
  consentTerms: false,
  consentMarketing: false,
};

export const FALLBACK_OCCUPATIONS = [
  "Other",
  "Engineer",
  "Teacher",
  "Healthcare professional",
  "Driver",
  "Retired",
  "Student",
  "Office / administrative",
];

export const FALLBACK_CPAP_USER = [
  "New User",
  "Less than 1 month",
  "1–3 months",
  "3–6 months",
  "6–12 months",
  "1–3 years",
  "More than 3 years",
];

export const FALLBACK_USAGE = [
  "Business Travel",
  "Personal Travel",
  "Daily Home Use",
  "Backup Device",
  "Camping / Outdoors",
];

export const FALLBACK_PURCHASE = [
  "MyTranscend.com",
  "Local Dealer",
  "Online retailer",
  "Medical equipment supplier",
  "Other",
];

export function friendlyError(raw: string): string {
  const m = (raw || "").toLowerCase();
  if (
    m.includes("argument must be of type") ||
    m.includes("received undefined") ||
    m.includes("buffer")
  ) {
    return "We couldn't complete sign-up. Please request a new code and try again.";
  }
  if (m.includes("invalid otp") || m.includes("expired"))
    return "That code is invalid or has expired. Request a new one.";
  if (m.includes("user already exists") || m.includes("already in use"))
    return "An account with this email already exists. Try logging in instead.";
  return raw || "Something went wrong.";
}

export function validateStep1(form: Form, hasStates: boolean): string | null {
  if (!form.countryCode) return "Country is required.";
  if (hasStates && !form.state) return "Please select a state.";
  if (!validName(form.firstName)) return "First Name is invalid.";
  if (!validName(form.lastName)) return "Last Name is invalid.";
  if (!validEmail(form.email)) return "Please enter a valid email.";
  return null;
}
export function validateStep2(form: Form): string | null {
  if (!form.dob || !/^\d{4}-\d{2}-\d{2}$/.test(form.dob)) return "Date of Birth is required.";
  if (!form.cpapUser) return "Tell us how long you have been a CPAP user.";
  if (!form.transcendUsage) return "Tell us how you use the Transcend device.";
  return null;
}
export function validateStep3(form: Form): string | null {
  if (!form.mobile) return "Mobile number is required.";
  if (!isValidPhoneNumber(form.mobile)) return "Please enter a valid mobile number.";
  if (!validatePassword(form.password)) return "Password does not meet the policy.";
  if (form.password !== form.confirmPassword) return "Passwords do not match.";
  if (!form.consentTerms) return "Please accept the Terms of Use to continue.";
  if (form.providerEmail && !validEmail(form.providerEmail))
    return "Care Provider email is not valid.";
  return null;
}

export function buildPatientRegistration(
  form: Form,
  countryName: string,
  timeZone: string,
): CreateUserDto {
  const trim = (s: string) => s.trim();

  return {
    firstName: trim(form.firstName),
    lastName: trim(form.lastName),
    email: trim(form.email),
    password: form.password,
    dob: trim(form.dob), // yyyy-MM-dd (ISO date string)
    state: trim(form.state),
    country: countryName,
    mobile: trim(form.mobile),
    cpapUser: trim(form.cpapUser),
    transcendDevice: "Transcend 365 miniCPAP",
    occupation: trim(form.occupation),
    gender: "",
    city: "",
    pincode: undefined,
    countryCode: "", // dial code embedded in `mobile` E.164
    profileImage: "",
    provider: trim(form.provider),
    providerEmail: trim(form.providerEmail),
    dealerName: "",
    devicePurchased: trim(form.devicePurchased),
    timeZone: timeZone,
    deviceId: "",
    eventCount: 0,
    isFirmwareUpdate: false,
  };
}
