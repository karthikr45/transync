import { NavigationTabs } from "@/components/ui/NavigationTabs";
import { deviceTabs, type DeviceTab } from "../presentation/navigation";
import type { Mode } from "../presentation/directory-config";

export function DeviceTabs({ mode, active }: { mode: Mode; active: DeviceTab }) {
  const tabs = deviceTabs(mode);
  const current = tabs.find((tab) => tab.key === active);
  return (
    <NavigationTabs
      items={tabs}
      activeHref={current?.href ?? ""}
      label="Device management sections"
    />
  );
}
