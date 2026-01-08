import { withAuth } from "next-auth/middleware";

export default withAuth(
  function middleware(req) {
    const role = req.nextauth.token?.role;

    // Proteksi halaman admin
    if (req.nextUrl.pathname.startsWith("/dashboard/admin")) {
      if (role !== "Admin" && role !== "SuperAdmin") {
        return Response.redirect(new URL("/unauthorized", req.url));
      }
    }

    // Proteksi halaman superadmin
    if (req.nextUrl.pathname.startsWith("/dashboard/superadmin")) {
      if (role !== "SuperAdmin") {
        return Response.redirect(new URL("/unauthorized", req.url));
      }
    }

    // Proteksi halaman user biasa
    if (req.nextUrl.pathname.startsWith("/dashboard/user")) {
      if (role !== "User" && role !== "Admin" && role !== "SuperAdmin") {
        return Response.redirect(new URL("/unauthorized", req.url));
      }
    }
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token, // wajib login
    },
  }
);

export const config = {
  matcher: [
    "/dashboard/:path*",
  ],
};
