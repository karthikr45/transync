/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === "production";

// The browser calls the upstream API directly. Add its origin to
// connect-src so CSP doesn't block the requests.
const apiOrigin = (() => {
  const u = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";
  try {
    return new URL(u).origin;
  } catch {
    return "";
  }
})();

// Upgrade requests only in production with an HTTPS API. In development,
// Safari also upgrades localhost assets, but the dev server serves HTTP.
const apiIsHttps = apiOrigin.startsWith("https:");

const csp = [
  "default-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"}`,
  "img-src 'self' data: https://mytranscend.com https://cpapfiles.blob.core.windows.net",
  "font-src 'self' data:",
  `connect-src 'self'${apiOrigin ? ` ${apiOrigin}` : ""}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(isProd && apiIsHttps ? ["upgrade-insecure-requests"] : []),
].join("; ");

const nextConfig = {
  output: "standalone",
  reactStrictMode: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  compiler: {
    removeConsole: isProd ? { exclude: ["error", "warn"] } : false,
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "X-DNS-Prefetch-Control", value: "off" },
          { key: "Content-Security-Policy", value: csp },
        ],
      },
    ];
  },
};

export default nextConfig;
