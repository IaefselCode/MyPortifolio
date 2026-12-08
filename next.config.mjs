/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // sharp loads libvips through dlopen, so bundle tracing does not see it and the
  // deployed function can fail with ERR_DLOPEN_FAILED. Include it explicitly for
  // the upload route only (libvips is tens of megabytes).
  outputFileTracingIncludes: {
    "/api/upload": [
      "./node_modules/@img/**/*",
      "./node_modules/.pnpm/@img+sharp-libvips-linux-x64@*/node_modules/@img/sharp-libvips-linux-x64/**/*",
    ],
    // opengraph-image reads these from disk; public/ is only available to the
    // route if it is traced into the output.
    "/opengraph-image": ["./public/fonts/**", "./public/me.png"],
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
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
