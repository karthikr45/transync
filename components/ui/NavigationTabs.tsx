import Link from "next/link";

export type NavigationTab = { href: string; label: string };
/** Route-backed tabs use link semantics, preserving bookmarks and browser navigation. */
export function NavigationTabs({
  items,
  activeHref,
  label,
}: {
  items: readonly NavigationTab[];
  activeHref: string;
  label: string;
}) {
  return (
    <nav
      aria-label={label}
      className="mb-6 flex max-w-full gap-1 overflow-x-auto border-b border-slate-200 pb-1"
    >
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.href === activeHref ? "page" : undefined}
          className={`shrink-0 whitespace-nowrap rounded-t-lg border-b-2 px-4 py-3 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-600 ${item.href === activeHref ? "border-brand-600 bg-brand-50 text-brand-700" : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
