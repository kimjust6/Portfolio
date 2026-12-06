const isDev = process.env.NODE_ENV !== "production";

const CONTENT_SECURITY_POLICY = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://challenges.cloudflare.com https://va.vercel-scripts.com`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://i.imgur.com",
    "font-src 'self' data:",
    "connect-src 'self' https://challenges.cloudflare.com https://vitals.vercel-insights.com",
    "frame-src https://challenges.cloudflare.com",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
].join("; ");

const LEGACY_RESUME_PATHS = [
    "/Justin%20Kim%20Resume%202026.pdf",
    "/Justin%20Kim%20Resume%202023.pdf",
    "/Justin%20Kim%20Resume%20OLD.pdf",
];

/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        remotePatterns: [{ protocol: "https", hostname: "i.imgur.com" }],
        formats: ["image/avif", "image/webp"],
    },
    outputFileTracingIncludes: {
        "/api/cv": ["./private/**/*"],
    },
    async redirects() {
        return LEGACY_RESUME_PATHS.map((source) => ({
            source,
            destination: "/#home",
            permanent: false,
        }));
    },
    async headers() {
        return [
            {
                source: "/:path*",
                headers: [
                    {
                        key: "X-Content-Type-Options",
                        value: "nosniff",
                    },
                    {
                        key: "Referrer-Policy",
                        value: "strict-origin-when-cross-origin",
                    },
                    {
                        key: "X-Frame-Options",
                        value: "DENY",
                    },
                    {
                        key: "Content-Security-Policy",
                        value: CONTENT_SECURITY_POLICY,
                    },
                    ...(isDev
                        ? []
                        : [
                              {
                                  key: "Strict-Transport-Security",
                                  value: "max-age=63072000; includeSubDomains; preload",
                              },
                          ]),
                ],
            },
        ];
    },
    reactStrictMode: true,
};

export default nextConfig;
