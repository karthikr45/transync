import { request } from "@/lib/http/validated-request";
import { qs } from "@/lib/http/query";
import {
  claimedDevicesResponseSchema,
  deviceUsersResultSchema,
} from "@/features/device-management/legacy-contracts";
import type { DeviceUsersQuery } from "@/features/device-management/legacy-contracts";
export const legacyDeviceApi = {
  listDevices: () => request(claimedDevicesResponseSchema, "/home-care/devices/list"),
  listDeviceUsers: (query: DeviceUsersQuery = {}, signal?: AbortSignal) =>
    request(deviceUsersResultSchema, `/home-care/devices/users${qs(query)}`, { signal }),
};
