/** @type {import('next').NextConfig} */
const nextConfig = {
  trailingSlash: true,
  images: {
    unoptimized: true,
  },

  async rewrites() {
    return [
      // ⚠️ KECUALIKAN NextAuth
      {
        source: "/api/auth/:path*",
        destination: "/api/auth/:path*", // biarkan Next.js menangani NextAuth
      },

      // Semua API lain diarahkan ke backend Express
      {
        source: "/api/:path*",
        destination: "http://localhost:5000/api/:path*",
      },
    ];
  },
};

export default nextConfig;
