"use client";

// UI standard: UI-STANDARDS.json (enforced by npm run ui:check).
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus_Jakarta_Sans, Newsreader } from "next/font/google";
import Link from "next/link";
import {
  User,
  Building2,
  Eye,
  ArrowRight,
  ShieldCheck,
  Activity,
  Users,
  Lock,
  AlertTriangle,
} from "lucide-react";
import Logo from "@/components/Logo";
import { currentSessionDestination } from "@/lib/auth";
import { RoleCard } from "./components";

// Brand typography, matched to mytranscend.com: Plus Jakarta Sans for UI
// text, Newsreader italic for the headline's accent word. Scoped to this
// page only — next/font self-hosts them, so there's no external request.
const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});
const serifItalic = Newsreader({
  subsets: ["latin"],
  weight: ["500"],
  style: ["italic"],
});

export default function LandingPage() {
  const router = useRouter();

  // A signed-in visitor hitting "/" (bookmark, typed URL, browser Back) goes
  // straight to their portal. Unlike PublicGuard this never blocks the
  // marketing page behind a loading screen — the common visitor here is
  // signed out, and this page is the first impression.
  useEffect(() => {
    const dest = currentSessionDestination();
    if (dest) router.replace(dest);
  }, [router]);

  return (
    <div className={`min-h-screen bg-[#FFFFFF] text-[#142536] ${sans.className}`}>
      <header className="border-b border-[#ECE6D8] bg-[#FFFFFF]">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <Logo className="h-7 w-auto" />
            <div className="text-xs text-[#7C8699] border-l border-[#ECE6D8] pl-3">
              Cloud Compliance Portal
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="rounded-full border-[1.5px] border-[#D8D2C4] px-5 py-2.5 text-sm font-bold hover:bg-[#F6F3EA] transition"
            >
              Log on
            </Link>
            <Link
              href="/register"
              className="rounded-full bg-[#2563EB] text-white px-5 py-2.5 text-sm font-bold hover:bg-[#1D4ED8] transition"
            >
              Register
            </Link>
          </div>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-6 pt-16 pb-12">
        <div className="flex flex-wrap gap-12 items-center">
          <div className="flex-[999_1_480px] min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#008794]/10 text-[#00707A] text-xs font-bold uppercase tracking-wide px-3.5 py-1.5 mb-5">
              Cloud Compliance Portal
            </div>
            <h1 className="text-[44px] sm:text-[52px] leading-[1.12] font-bold tracking-tight">
              Manage Transcend compliance,
              <br />
              <span className={serifItalic.className} style={{ fontStyle: "italic" }}>
                from anywhere.
              </span>
            </h1>
            <p className="mt-5 text-[17px] leading-relaxed text-[#4B5468] max-w-[480px]">
              Patients view their therapy. Home-care providers track full patient populations.
              Authorized monitors review compliance for clinical or insurance purposes — all from
              one secure portal.
            </p>
            <div className="mt-7 flex flex-wrap gap-3.5">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full bg-[#2563EB] text-white px-6 py-3.5 text-[15px] font-bold hover:bg-[#1D4ED8] transition"
              >
                Log on <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#D8D2C4] px-6 py-3.5 text-[15px] font-bold hover:bg-[#F6F3EA] transition"
              >
                Register
              </Link>
            </div>
            <p className="mt-6 text-[13px] text-[#7C8699]">
              Trusted by home-care providers, authorized monitors and patients across the US.
            </p>
          </div>

          <div className="flex-[1_1_420px] min-w-[320px] relative">
            <div
              className="absolute w-64 h-64 rounded-full -top-10 -right-8 pointer-events-none"
              style={{
                background: "radial-gradient(circle, rgba(0,135,148,0.22), transparent 70%)",
                filter: "blur(6px)",
              }}
            />
            <div
              className="absolute w-56 h-56 rounded-full -bottom-8 -left-8 pointer-events-none"
              style={{
                background: "radial-gradient(circle, rgba(20,37,54,0.10), transparent 70%)",
                filter: "blur(6px)",
              }}
            />

            <div
              className="card relative rounded-2xl p-6"
              style={{ boxShadow: "0 24px 60px rgba(20,37,54,0.14)" }}
              aria-hidden="true"
            >
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2 h-2 rounded-full bg-[#00C49A]"
                    style={{ boxShadow: "0 0 0 3px rgba(0,196,154,0.2)" }}
                  />
                  <span className="text-xs font-bold text-[#00707A]">Live</span>
                </div>
                <span className="text-xs text-[#8A93A6]">provider.transcend.app</span>
              </div>

              <div className="flex items-center gap-5 mb-5">
                <div className="relative w-[112px] h-[112px] shrink-0">
                  <svg viewBox="0 0 112 112" className="w-full h-full -rotate-90">
                    <circle cx="56" cy="56" r="48" fill="none" stroke="#EEF1F5" strokeWidth="10" />
                    <circle
                      cx="56"
                      cy="56"
                      r="48"
                      fill="none"
                      stroke="url(#ringGrad)"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray="301.6"
                      strokeDashoffset="42.2"
                    />
                    <defs>
                      <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#008794" />
                        <stop offset="100%" stopColor="#142536" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="text-2xl font-extrabold">86%</div>
                    <div className="text-[11px] text-[#7C8699]">Compliant</div>
                  </div>
                </div>

                <div className="flex-1 flex flex-col gap-2.5">
                  <div className="flex items-center gap-3 bg-[#F0F6F6] rounded-xl px-3.5 py-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#008794]/15 text-[#00707A] flex items-center justify-center shrink-0">
                      <Users className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[11px] text-[#7C8699] leading-tight">Patients</div>
                      <div className="text-lg font-bold leading-tight">214</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 bg-[#FBF1EC] rounded-xl px-3.5 py-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#B5604A]/15 text-[#B5604A] flex items-center justify-center shrink-0">
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[11px] text-[#7C8699] leading-tight">At risk</div>
                      <div className="text-lg font-bold leading-tight text-[#B5604A]">9</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-[#F7F9F9] rounded-xl px-4 pt-3.5 pb-3">
                <div className="flex items-baseline justify-between mb-1.5">
                  <span className="text-xs font-bold text-[#3E4557]">
                    Nightly usage, past 7 days
                  </span>
                  <span className="text-[11px] font-bold text-[#00707A]">avg 6.8 hrs</span>
                </div>
                <svg viewBox="0 0 400 110" className="w-full h-[72px]">
                  <defs>
                    <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#008794" />
                      <stop offset="100%" stopColor="#142536" />
                    </linearGradient>
                    <linearGradient id="areaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#008794" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#008794" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M10,70 C40,66 55,58 73,55 C91,52 119,58 137,62 C155,66 182,46 200,40 C218,34 245,54 263,50 C281,46 309,34 327,30 C345,26 372,34 390,38 L390,110 L10,110 Z"
                    fill="url(#areaGrad)"
                  />
                  <path
                    d="M10,70 C40,66 55,58 73,55 C91,52 119,58 137,62 C155,66 182,46 200,40 C218,34 245,54 263,50 C281,46 309,34 327,30 C345,26 372,34 390,38"
                    fill="none"
                    stroke="url(#lineGrad)"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <circle cx="390" cy="38" r="5" fill="#142536" />
                </svg>
                <div className="flex justify-between text-[10px] text-[#A3ACBD] mt-1 px-px">
                  <span>Mon</span>
                  <span>Tue</span>
                  <span>Wed</span>
                  <span>Thu</span>
                  <span>Fri</span>
                  <span>Sat</span>
                  <span>Sun</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-b border-[#ECE6D8] bg-[#FFFFFF]">
        <div className="max-w-6xl mx-auto px-6 py-6 flex flex-wrap gap-6 justify-between">
          <div className="flex items-center gap-2.5 text-[13px] font-semibold text-[#3E4557]">
            <ShieldCheck className="w-[18px] h-[18px] text-[#142536]" aria-hidden="true" />
            HIPAA-minded data handling
          </div>
          <div className="flex items-center gap-2.5 text-[13px] font-semibold text-[#3E4557]">
            <Activity className="w-[18px] h-[18px] text-[#142536]" aria-hidden="true" />
            Real-time compliance reporting
          </div>
          <div className="flex items-center gap-2.5 text-[13px] font-semibold text-[#3E4557]">
            <Users className="w-[18px] h-[18px] text-[#142536]" aria-hidden="true" />
            Built for home-care teams
          </div>
          <div className="flex items-center gap-2.5 text-[13px] font-semibold text-[#3E4557]">
            <Lock className="w-[18px] h-[18px] text-[#142536]" aria-hidden="true" />
            Secure 24/7 portal access
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#008794]/10 text-[#00707A] text-xs font-bold uppercase tracking-wide px-3.5 py-1.5 mb-4">
          Get started
        </div>
        <h2 className="text-[32px] font-bold tracking-tight">Three account types</h2>
        <p className="text-sm text-[#6B7280] mt-1.5">
          Pick the one that matches how you&apos;ll use Transcend.
        </p>
        <div className="mt-8 grid md:grid-cols-3 gap-6">
          <RoleCard
            index="01"
            accent="teal"
            tag="Full data access"
            icon={<Building2 className="w-6 h-6" />}
            title="Homecare Provider"
            desc="An institution that tracks compliance for a patient population. Full access to patient data, including editing and sharing with other accounts."
            href="/provider/dashboard"
            cta="Open provider portal"
          />
          <RoleCard
            index="02"
            accent="navy"
            tag="Read-only access"
            icon={<Eye className="w-6 h-6" />}
            title="Authorized Monitor"
            desc="Read-only access for clinicians, monitoring services, or insurance providers. Homecare Providers must share patients with you."
            href="/monitor/dashboard"
            cta="Open monitor portal"
          />
          <RoleCard
            index="03"
            accent="amber"
            tag="Patient self-service"
            icon={<User className="w-6 h-6" />}
            title="Individual User"
            desc="A patient with a Transcend device, tracking their own compliance and sharing data with their care team."
            href="/patient/dashboard"
            cta="Open my portal"
          />
        </div>
      </section>

      <footer className="border-t border-[#ECE6D8]">
        <div className="max-w-6xl mx-auto px-6 py-7 flex flex-wrap gap-3 items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Logo className="h-[18px] w-auto opacity-75" />
            <span className="text-xs text-[#8A93A6]">© 2026 Transcend. Patient and provider portal.</span>
          </div>
          <div className="flex gap-4 text-xs text-[#6B7280]">
            <Link href="#">Privacy</Link>
            <Link href="#">Terms</Link>
            <Link href="#">Support</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
