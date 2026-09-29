import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { NavigationTabs } from "@/components/ui/NavigationTabs";
import { deviceTabs } from "@/features/device-management/presentation/navigation";
import { isInventoryActionEnabled } from "@/features/device-management/domain/scope";

it("keeps device links within the selected role and marks only the active page", () => {
  for (const role of ["admin", "provider"] as const) {
    const items = deviceTabs(role);
    expect(items.every((item) => item.href.startsWith(`/${role}/`))).toBe(true);
    const html = renderToStaticMarkup(
      createElement(NavigationTabs, {
        items,
        activeHref: items[1].href,
        label: "Device management",
      }),
    );
    expect(html).toContain('aria-label="Device management"');
    expect(html.match(/aria-current="page"/g)).toHaveLength(1);
    for (const item of items) expect(html).toContain(`href="${item.href}"`);
  }
});

it("defers patient linking while preserving device custody actions", () => {
  expect(isInventoryActionEnabled("assign")).toBe(false);
  expect(isInventoryActionEnabled("return")).toBe(false);
  for (const action of ["transfer", "release", "accept", "restrict", "retire"])
    expect(isInventoryActionEnabled(action)).toBe(true);
});
