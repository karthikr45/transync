import { deviceTabs } from "@/features/device-management/presentation/navigation";
import {
  LayoutDashboard,
  ListChecks,
  Users,
  HardDrive,
  FileText,
  Bell,
  Settings,
} from "lucide-react";
import HomeCareShell from "@/components/HomeCareShell";
import AuthGuard from "@/components/AuthGuard";
import type { NavItem } from "@/components/PortalShell";

const nav: NavItem[] = [
  {
    href: "/provider/dashboard",
    label: "Dashboard",
    icon: <LayoutDashboard className="w-4 h-4" />,
  },
  { href: "/provider/worklist", label: "Worklist", icon: <ListChecks className="w-4 h-4" /> },
  { href: "/provider/patients", label: "Patients", icon: <Users className="w-4 h-4" /> },
  {
    href: "/provider/devices",
    label: "Device Management",
    icon: <HardDrive className="w-4 h-4" />,
    activePaths: deviceTabs("provider").map((tab) => tab.href),
    // Claiming/allocating devices is an organisation-account action; institutions
    // and clinicians only ever see the devices assigned to them (Dashboard/Patients/Reports).
    roles: ["user"],
  },

  { href: "/provider/reports", label: "Reports", icon: <FileText className="w-4 h-4" /> },
  { href: "/provider/alerts", label: "Alerts", icon: <Bell className="w-4 h-4" /> },
  {
    href: "/provider/settings",
    label: "Settings",
    icon: <Settings className="w-4 h-4" />,
    roles: ["user"],
  },
];

export default function ProviderLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard
      requireKind="home-care"
      requireRole={["user", "institution", "clinician"]}
      requireUserType="home_care_provider"
    >
      <HomeCareShell role="Homecare Provider" nav={nav}>
        {children}
      </HomeCareShell>
    </AuthGuard>
  );
}
