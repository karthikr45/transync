"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getCurrentEndUser, getCurrentUser, getUserKind } from "@/lib/auth";
import type { AccountRole, UserType } from "@/features/identity/contracts";

type Props = {
  requireKind: "home-care" | "end-user";
  requireRole?: AccountRole | AccountRole[];
  requireUserType?: UserType;
  children: React.ReactNode;
};

export default function AuthGuard({ requireKind, requireRole, requireUserType, children }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const kind = getUserKind();
    const goLogin = () => {
      const next = pathname ? `?next=${encodeURIComponent(pathname)}` : "";
      router.replace(`/login${next}`);
    };

    if (kind !== requireKind) {
      goLogin();
      return;
    }

    if (requireKind === "home-care") {
      const user = getCurrentUser();
      if (!user) {
        goLogin();
        return;
      }
      const roles = requireRole && (Array.isArray(requireRole) ? requireRole : [requireRole]);
      if (roles && !roles.includes(user.role)) {
        goLogin();
        return;
      }
      // Institutions and clinicians have no userType of their own; the check only
      // applies to the organisation's own "user" account (HCP vs. authorized monitor).
      if (requireUserType && user.role === "user" && user.userType !== requireUserType) {
        goLogin();
        return;
      }
    } else {
      const eu = getCurrentEndUser();
      if (!eu) {
        goLogin();
        return;
      }
    }

    setReady(true);
  }, [router, pathname, requireKind, requireRole, requireUserType]);

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
        Loading…
      </div>
    );
  }

  return <>{children}</>;
}
