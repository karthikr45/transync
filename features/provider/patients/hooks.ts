"use client";
import { useDevicePatients } from "@/features/device-management/hooks/use-device-patients";
import { LIMIT } from "./model";
export function useProviderPatientsModel() {
  return useDevicePatients(LIMIT);
}
