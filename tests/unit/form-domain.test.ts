import { expect, it } from "vitest";
import { resolveReportRange, CUSTOM_LABEL } from "@/features/patient/reports/model";
import {
  blank,
  buildPatientRegistration,
  validateStep1,
  validateStep3,
} from "@/features/register/patient/model";
it("custom report periods include both dates and select the matching session window", () => {
  expect(resolveReportRange(CUSTOM_LABEL, "2026-09-01", "2026-09-07")).toEqual({
    session: 1,
    requestedDays: 7,
  });
  expect(resolveReportRange("90 Days", "", "")).toEqual({ session: 3, requestedDays: 90 });
});
it("registration requires a state when the selected country exposes a state list", () => {
  expect(
    validateStep1(
      { ...blank, firstName: "Test", lastName: "Patient", email: "p@example.test" },
      true,
    ),
  ).toContain("state");
});
it("registration DTO trims profile text but preserves the password verbatim", () => {
  const dto = buildPatientRegistration(
    { ...blank, firstName: " Test ", password: " A-valid-password-1! " },
    "United States",
    "UTC",
  );
  expect(dto.firstName).toBe("Test");
  expect(dto.password).toBe(" A-valid-password-1! ");
  expect(dto.country).toBe("United States");
  expect(dto.timeZone).toBe("UTC");
});
it("registration cannot proceed without consent even with valid credentials", () => {
  const form = {
    ...blank,
    mobile: "+14155552671",
    password: "TestStrong123!",
    confirmPassword: "TestStrong123!",
  };
  expect(validateStep3(form)).toContain("Terms");
});
