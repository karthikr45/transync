import { describe, expect, it, vi, beforeEach } from "vitest";
const transport = vi.hoisted(() => vi.fn());
vi.mock("@/lib/http/client", () => ({ apiFetch: transport }));
import { identityApi } from "@/features/identity/api";
import { reportsApi } from "@/features/reports/api";
import { organizationsApi } from "@/features/admin/organizations/api";
import { publicMetadataApi } from "@/features/metadata/api";
import { sharingApi } from "@/features/sharing/api";
import { adminPatientsApi } from "@/features/admin/patients/api";
import { areaRowSchemas } from "@/features/device-management/domain/schemas";

beforeEach(() => transport.mockReset());
describe("API response contracts", () => {
  it("rejects malformed login before a session can be established", async () => {
    transport.mockResolvedValue({
      token: "secret",
      refreshToken: "refresh",
      user: { role: "super_admin" },
    });
    await expect(
      identityApi.login({ email: "a@example.test", password: "x" }),
    ).rejects.toMatchObject({ statusCode: 502 });
  });
  it("profile reads accept a credential-free profile and strip unexpected tokens", async () => {
    transport.mockResolvedValue({
      _id: "p1",
      email: "a@example.test",
      token: "must-not-replace-session",
    });
    await expect(identityApi.getByEmail("a@example.test")).resolves.toEqual({
      _id: "p1",
      email: "a@example.test",
    });
  });
  it("rejects string-valued clinical numbers instead of rendering a fabricated measurement", async () => {
    transport.mockResolvedValue({
      ahi: "5",
      avgLeak: 1,
      usageHours: 2,
      maskRemoved: 0,
      sleepScore: 80,
    });
    await expect(
      reportsApi.getDataBySession({ email: "a@example.test", deviceId: "D1", session: 1 }),
    ).rejects.toMatchObject({ statusCode: 502 });
  });
  it("rejects broken organization and sharing arrays", async () => {
    transport.mockResolvedValue({ total: 1, limit: 25, offset: 0, clients: [{ id: "c1" }] });
    await expect(organizationsApi.adminClients()).rejects.toMatchObject({ statusCode: 502 });
    transport.mockResolvedValue({ shares: "not-an-array" });
    await expect(sharingApi.listMyShares()).rejects.toMatchObject({ statusCode: 502 });
  });
  it("keeps numeric metadata option IDs for signup and administration", async () => {
    transport.mockResolvedValue({
      occupation: [{ label: "Engineer", value: 42 }],
      otherSetting: true,
    });
    await expect(publicMetadataApi.getMetadata()).resolves.toMatchObject({
      occupation: [{ label: "Engineer", value: 42 }],
    });
  });
  it("preserves the intentionally open admin patient JSON contract", async () => {
    const response = { patients: [{ id: "p1", custom: { nested: [1, true, null] } }], page: 1 };
    transport.mockResolvedValue(response);
    await expect(adminPatientsApi.adminPatients({ page: 1 })).resolves.toEqual(response);
  });
  it("requires fields and actions appropriate to the device area", () => {
    expect(
      areaRowSchemas.inventory.safeParse({
        id: "d",
        serial: "S",
        model: "Mini",
        status: "claimed",
        allowedActions: ["approve"],
      }).success,
    ).toBe(false);
    expect(areaRowSchemas.registry.safeParse({ id: "d", action: "claim" }).success).toBe(false);
    expect(
      areaRowSchemas.transfers.safeParse({
        id: "t",
        serial: "S",
        status: "pending_review",
        allowedActions: ["approve"],
      }).success,
    ).toBe(true);
  });
  it("rejects unsafe PDF URL protocols before opening them", async () => {
    transport.mockResolvedValue("javascript:alert(1)");
    await expect(
      reportsApi.generatePdf({
        email: "a@example.test",
        deviceId: "S",
        session: 1,
        name: "Test",
        language: "en",
        type: "STANDARD",
      }),
    ).rejects.toMatchObject({ statusCode: 502 });
  });
});

it("forwards report cancellation to transport", async () => {
  const controller = new AbortController();
  transport.mockResolvedValue({ lastEvent: "event", lastSyncDate: "2026-09-28" });
  await reportsApi.getLastSyncDate({ email: "p@example.test", deviceId: "D1" }, controller.signal);
  expect(transport).toHaveBeenCalledWith(expect.stringContaining("/event/getLastSyncDate"), {
    signal: controller.signal,
  });
});
