import { request } from "@/lib/http/validated-request";
import {
  hcpUserSchema,
  hcpUsersListEnvelopeSchema,
  removeHcpUserResultSchema,
  hcpDevicesListResultSchema,
  uploadDeviceIdsResultSchema,
  type CreateHcpUserDto,
  type UpdateHcpUserDto,
  type DeviceIdsDto,
  type AssignDeviceIdsDto,
} from "@/features/provider/settings/users/contracts";
import { parseHcpUsersList } from "@/features/provider/settings/users/model";

export const hcpUsersApi = {
  list: async () => {
    const envelope = await request(hcpUsersListEnvelopeSchema, "/home-care/hcp/users");
    return parseHcpUsersList(envelope);
  },
  create: (dto: CreateHcpUserDto) =>
    request(hcpUserSchema, "/home-care/hcp/users", { method: "POST", body: JSON.stringify(dto) }),
  update: (id: string, dto: UpdateHcpUserDto) =>
    request(hcpUserSchema, `/home-care/hcp/users/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(dto),
    }),
  remove: (id: string) =>
    request(removeHcpUserResultSchema, `/home-care/hcp/users/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
  listDevices: () => request(hcpDevicesListResultSchema, "/home-care/hcp/devices"),
  assignDevices: (id: string, dto: AssignDeviceIdsDto) =>
    request(hcpUserSchema, `/home-care/hcp/users/${encodeURIComponent(id)}/devices/assign`, {
      method: "POST",
      body: JSON.stringify(dto),
    }),
  unassignDevices: (id: string, dto: DeviceIdsDto) =>
    request(hcpUserSchema, `/home-care/hcp/users/${encodeURIComponent(id)}/devices/unassign`, {
      method: "POST",
      body: JSON.stringify(dto),
    }),
  uploadDeviceIds: (dto: DeviceIdsDto) =>
    request(uploadDeviceIdsResultSchema, "/home-care/devices/upload", {
      method: "POST",
      body: JSON.stringify(dto),
    }),
};
