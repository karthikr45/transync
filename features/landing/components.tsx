import Link from "next/link";
import { ArrowRight } from "lucide-react";

const ACCENTS = {
  teal: {
    tint: "from-[#F0F6F6]",
    badge: "from-[#00A0AD] to-[#00565C]",
    glow: "bg-[#008794]/25",
    pillBg: "bg-[#008794]/10",
    pillText: "text-[#00707A]",
    watermark: "text-[#008794]/[0.08]",
  },
  navy: {
    tint: "from-[#F2F4F8]",
    badge: "from-[#3C5A7D] to-[#142536]",
    glow: "bg-[#142536]/20",
    pillBg: "bg-[#142536]/[0.07]",
    pillText: "text-[#3E4557]",
    watermark: "text-[#142536]/[0.06]",
  },
  amber: {
    tint: "from-[#FBF1EC]",
    badge: "from-[#D4886A] to-[#8A4630]",
    glow: "bg-[#B5604A]/25",
    pillBg: "bg-[#B5604A]/10",
    pillText: "text-[#B5604A]",
    watermark: "text-[#B5604A]/[0.08]",
  },
} as const;

export function RoleCard({
  icon,
  title,
  desc,
  href,
  cta,
  index,
  tag,
  accent,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  href: string;
  cta: string;
  index: string;
  tag: string;
  accent: keyof typeof ACCENTS;
}) {
  const a = ACCENTS[accent];
  return (
    <Link
      href={href}
      className={`group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-b ${a.tint} to-white p-7 flex flex-col transition-all duration-200 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-slate-900/10`}
    >
      <span
        className={`absolute -top-2 -right-1 text-[72px] leading-none font-extrabold ${a.watermark} select-none`}
        aria-hidden="true"
      >
        {index}
      </span>

      <div className="relative w-fit">
        <div className={`absolute -inset-3 rounded-full blur-xl ${a.glow}`} aria-hidden="true" />
        <div
          className={`relative w-14 h-14 rounded-2xl bg-gradient-to-br ${a.badge} text-white flex items-center justify-center shadow-lg`}
        >
          {icon}
        </div>
      </div>

      <h3 className="relative mt-5 text-lg font-bold text-[#142536]">{title}</h3>
      <span
        className={`relative mt-2 inline-block w-fit text-[11px] font-bold uppercase tracking-wide ${a.pillBg} ${a.pillText} rounded-full px-2.5 py-1`}
      >
        {tag}
      </span>
      <p className="relative mt-3.5 text-sm text-slate-600 leading-relaxed flex-1">{desc}</p>
      <span className="relative mt-5 text-sm font-bold text-[#142536] inline-flex items-center gap-1.5">
        {cta}
        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1.5" />
      </span>
    </Link>
  );
}
